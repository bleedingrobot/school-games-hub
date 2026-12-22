#!/usr/bin/env bash
# Rebuilds Thrill Park's game (public/thrill/) from OpenCoaster at the pinned commit with the hub's changes (hub.patch).
# Takes about 15 minutes and needs about 3 GB of disk (OpenCoaster renders all its sprites first). Run from anywhere:
#   vendor/opencoaster/build.sh
# Then check the game (PREVIEW=thrill npx vite --config vite.game-preview.config.ts) and commit public/thrill/.
set -euo pipefail

COMMIT=83ab0049ba8786e3efb191d7f64c7367c2113b5c
HERE="$(cd "$(dirname "$0")" && pwd)"
REPO="$(cd "$HERE/../.." && pwd)"
WORK="$(mktemp -d /tmp/opencoaster-build.XXXXXX)"
OUT="$REPO/public/thrill"

echo "Building OpenCoaster $COMMIT in $WORK"
git clone --quiet https://github.com/tilework-tech/opencoaster "$WORK/oc"
cd "$WORK/oc"
git checkout --quiet "$COMMIT"
git apply "$HERE/hub.patch"

npx -y pnpm@10 install --frozen-lockfile
# OpenCoaster's own art steps: render every sprite at 2x into public/sprites.
npx -y pnpm@10 art:prepare
# The hub's art steps: 1x sprites, packed, colour pages as WebP.
node "$HERE/tools/half.mjs" public/sprites "$WORK/sprites1x"
cp "$HERE/tools/pack1x.ts" tools/art/pack1x.ts
# Pages of 1024 x 1024 (not 2048) keep each picture under the site's 400 KB limit; the biggest 1x sprite is 320 px.
sed -i 's/export const MAX_PAGE_SIZE = 2048;/export const MAX_PAGE_SIZE = 1024;/' tools/art/pack.ts
npx tsx tools/art/pack1x.ts "$WORK/sprites1x"
node "$HERE/tools/towebp.mjs" "$WORK/sprites1x"
mv public/sprites "$WORK/sprites2x"
mkdir public/sprites
cp -r "$WORK/sprites1x/atlas" "$WORK/sprites1x/manifest.json" "$WORK/sprites1x/ui-icons" public/sprites/
npx -y pnpm@10 scenario-previews:generate
npx vite build

# Only what the game needs: no offline worker, icons, app manifest or trailer.
mkdir -p "$OUT"
find "$OUT" -mindepth 1 -delete
cp -r dist/index.html dist/assets dist/sprites dist/title-bg dist/scenario-previews "$OUT/"
cp LICENSE "$OUT/LICENSE.txt"
# The hub's phone styles go into the page itself (index.html has no hashed name, so browsers pick up a change).
node -e "
const fs = require('fs'), [css, page] = process.argv.slice(1);
fs.writeFileSync(page, fs.readFileSync(page, 'utf8').replace('</head>', () => '<style>\n' + fs.readFileSync(css, 'utf8') + '</style>\n  </head>'));
" "$HERE/hub-phone.css" "$OUT/index.html"
# The site's 400 KB picture limit: the busiest title pictures are made again a little smaller.
node -e "
const sharp = require('sharp'), fs = require('fs'), dir = process.argv[1];
(async () => { for (const f of fs.readdirSync(dir)) { const p = dir + '/' + f;
  if (fs.statSync(p).size > 390 * 1024) fs.writeFileSync(p, await sharp(p).resize(1440).webp({ quality: 65, effort: 6 }).toBuffer()); } })();
" "$OUT/title-bg"
du -sh "$OUT"
echo "Done. The build folder $WORK can be deleted."

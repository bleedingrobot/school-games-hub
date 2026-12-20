#!/usr/bin/env bash
# Rebuilds Doodle Drive's game (public/doodle/) from Doodle Drive at the pinned commit with the hub's changes (hub.patch).
# Takes about a minute. Run from anywhere:
#   vendor/doodle-drive/build.sh
# Then check the game (PREVIEW=doodle npx vite --config vite.game-preview.config.ts) and commit public/doodle/.
set -euo pipefail

COMMIT=9abd983376730c226af44ead993a9089951e1c1c
HERE="$(cd "$(dirname "$0")" && pwd)"
REPO="$(cd "$HERE/../.." && pwd)"
WORK="$(mktemp -d /tmp/doodle-drive-build.XXXXXX)"
OUT="$REPO/public/doodle"

echo "Building Doodle Drive $COMMIT in $WORK"
git clone --quiet --filter=blob:none https://github.com/pratyushshivam/doodle-drive "$WORK/dd"
cd "$WORK/dd"
git checkout --quiet "$COMMIT"
git apply "$HERE/hub.patch"

npm ci --no-audit --no-fund
npx tsc --noEmit
npx vite build

# Only what the game needs: no README pictures, share picture or icon.
mkdir -p "$OUT"
find "$OUT" -mindepth 1 -delete
cp -r dist/index.html dist/assets "$OUT/"
cp LICENSE "$OUT/LICENSE.txt"
cp node_modules/@fontsource-variable/bricolage-grotesque/LICENSE "$OUT/FONT-LICENSE.txt"
du -sh "$OUT"
echo "Done. The build folder $WORK can be deleted."

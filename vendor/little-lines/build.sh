#!/usr/bin/env bash
# Rebuilds Little Lines' game (public/lines/) from Little Lines at the pinned commit with the hub's changes (hub.patch).
# Takes about a minute. Run from anywhere:
#   vendor/little-lines/build.sh
# Then check the game (PREVIEW=lines npx vite --config vite.game-preview.config.ts) and commit public/lines/.
set -euo pipefail

COMMIT=622cb78fe2f169c6bab7815870507e28d20b88d8
HERE="$(cd "$(dirname "$0")" && pwd)"
REPO="$(cd "$HERE/../.." && pwd)"
WORK="$(mktemp -d /tmp/little-lines-build.XXXXXX)"
OUT="$REPO/public/lines"

echo "Building Little Lines $COMMIT in $WORK"
git clone --quiet https://github.com/draphael123/little-lines "$WORK/ll"
cd "$WORK/ll"
git checkout --quiet "$COMMIT"
git apply "$HERE/hub.patch"

npm ci --no-audit --no-fund
npx tsc -b
npx vite build

# Only what the game needs: no app icons, manifest or social pictures.
mkdir -p "$OUT"
find "$OUT" -mindepth 1 -delete
cp -r dist/index.html dist/assets "$OUT/"
cp LICENSE "$OUT/LICENSE.txt"
cp AUDIO_CREDITS.md "$OUT/AUDIO_CREDITS.md"
du -sh "$OUT"
echo "Done. The build folder $WORK can be deleted."

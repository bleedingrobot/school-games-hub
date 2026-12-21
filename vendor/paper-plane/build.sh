#!/usr/bin/env bash
# Rebuilds Paper Plane's game (public/plane/) from Paper Plane at the pinned commit with the hub's changes (hub.patch).
# Takes about a minute. Run from anywhere:
#   vendor/paper-plane/build.sh
# Then check the game (PREVIEW=plane npx vite --config vite.game-preview.config.ts) and commit public/plane/.
set -euo pipefail

COMMIT=d825bd70f9cf86d653ab2f186195167940d2cfd6
HERE="$(cd "$(dirname "$0")" && pwd)"
REPO="$(cd "$HERE/../.." && pwd)"
WORK="$(mktemp -d /tmp/paper-plane-build.XXXXXX)"
OUT="$REPO/public/plane"

echo "Building Paper Plane $COMMIT in $WORK"
git clone --quiet --filter=blob:none https://github.com/pratyushshivam/paper-plane "$WORK/pp"
cd "$WORK/pp"
git checkout --quiet "$COMMIT"
git apply "$HERE/hub.patch"

npm ci --no-audit --no-fund
npx tsc --noEmit
npx vitest run
npx vite build

# Only what the game needs: no README pictures, share picture or icon.
mkdir -p "$OUT"
find "$OUT" -mindepth 1 -delete
cp -r dist/index.html dist/assets "$OUT/"
cp LICENSE "$OUT/LICENSE.txt"
cp "$HERE/FONT-LICENSE.txt" "$OUT/FONT-LICENSE.txt"
du -sh "$OUT"
echo "Done. The build folder $WORK can be deleted."

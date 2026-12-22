#!/usr/bin/env bash
# Rebuilds Hivebound's game (public/hivebound/) from Hivebound at the pinned commit with the hub's changes (hub.patch).
# Takes about two minutes. Run from anywhere:
#   vendor/hivebound/build.sh
# Then check the game (PREVIEW=hivebound npx vite --config vite.game-preview.config.ts) and commit public/hivebound/.
set -euo pipefail

COMMIT=be10166e44f3d89db922ebb90671c10b89cd3e62
HERE="$(cd "$(dirname "$0")" && pwd)"
REPO="$(cd "$HERE/../.." && pwd)"
WORK="$(mktemp -d /tmp/hivebound-build.XXXXXX)"
OUT="$REPO/public/hivebound"

echo "Building Hivebound $COMMIT in $WORK"
git clone --quiet --filter=blob:none https://github.com/zernonia/hivebound "$WORK/hb"
cd "$WORK/hb"
git checkout --quiet "$COMMIT"
git apply "$HERE/hub.patch"

npm ci --no-audit --no-fund
# The fonts the original loaded from Google Fonts, bundled instead (SIL Open Font Licence).
npm i --no-save --no-audit --no-fund @fontsource/fredoka@5.3.1 @fontsource/patrick-hand@5.3.1
npx nuxt typecheck
npx nuxt generate

# Relative paths, so the game works wherever the hub is served (gameshub.nz, a preview, the old address).
mkdir -p "$OUT"
find "$OUT" -mindepth 1 -delete
cp -r .output/public/_nuxt "$OUT/"
rm -rf "$OUT/_nuxt/builds" "$OUT"/_nuxt/error-*.css
sed -e 's#"/hivebound/_nuxt/#"./_nuxt/#g' \
    -e 's#baseURL:"/hivebound/"#baseURL:location.pathname.replace(/[^/]*$/,"")#' \
    -e 's#buildAssetsDir:"/_nuxt/"#buildAssetsDir:"_nuxt/"#' \
    .output/public/index.html > "$OUT/index.html"
if grep -q '/hivebound/' "$OUT/index.html"; then echo "index.html still has an absolute path" >&2; exit 1; fi
cp LICENSE "$OUT/LICENSE.txt"
cp node_modules/@fontsource/fredoka/LICENSE "$OUT/FONT-LICENSE.txt"
du -sh "$OUT"
echo "Done. The build folder $WORK can be deleted."

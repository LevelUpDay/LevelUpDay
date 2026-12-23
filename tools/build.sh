#!/usr/bin/env bash
# Kodni ixchamlaydi: *.js / *.css -> min/ (index.html va sw.js faqat min/ dagi fayllarni ishlatadi).
# Har qanday .js/.css o'zgargach ishga tushiring:  bash tools/build.sh      Tekshirish:  bash tools/build.sh --check
set -euo pipefail
cd "$(dirname "$0")/.."
OUT=min
if [ "${1:-}" = "--check" ]; then OUT=$(mktemp -d); fi
ES="${ESBUILD:-npx --yes esbuild@0.25.0}"
mkdir -p "$OUT"
JS=$(ls *.js | grep -vx -e sw.js -e qrcode.js); CSS=$(ls *.css)
$ES $JS $CSS --minify-whitespace --minify-identifiers --charset=utf8 --log-level=error --outdir="$OUT"
# CSS ichidagi nisbiy manzillar: min/ bir papka ichkarida
perl -pi -e 's#url\((["\x27]?)(vendor|icons|img)/#url($1../$2/#g' "$OUT"/*.css
if [ "$OUT" != min ]; then
  if diff -rq "$OUT" min; then echo "min/ yangi"; else echo "min/ eskirgan: bash tools/build.sh ni ishga tushiring"; exit 1; fi
fi

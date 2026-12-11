#!/usr/bin/env bash
# Refresh the plugin's bundled data (figures JSON + boundary GeoJSON) from the
# data repo, then repackage the plugin zip.
#   1. RCVDA_SKIP_FETCH=1  -> keep the existing bundled copies
#   2. a sibling checkout  -> ../tees-valley-neet/data/<file>
#   3. jsDelivr            -> the public data repo over the network
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PLUG="$ROOT/plugin/rcvda-neet"
DATA_REF="${RCVDA_DATA_REF:-main}"
SIB="$ROOT/../tees-valley-neet/data"
CDN="https://cdn.jsdelivr.net/gh/rcvda/tees-valley-neet@${DATA_REF}/data"

refresh() { # <relative-path> <validator-grep>
  local f="$1" pat="$2" dst="$PLUG/assets/data/$1"
  mkdir -p "$(dirname "$dst")"
  if [ "${RCVDA_SKIP_FETCH:-}" = "1" ]; then echo "skip $f (RCVDA_SKIP_FETCH)"; return; fi
  if [ -f "$SIB/$f" ] && grep -q "$pat" "$SIB/$f"; then cp "$SIB/$f" "$dst"; echo "$f from sibling"; return; fi
  if command -v curl >/dev/null 2>&1 && curl -fsSL "$CDN/$f" -o "$dst.tmp" && grep -q "$pat" "$dst.tmp"; then mv "$dst.tmp" "$dst"; echo "$f from CDN"; return; fi
  rm -f "$dst.tmp" 2>/dev/null || true; echo "WARNING: could not refresh $f — keeping bundled copy."
}
refresh "neet-data.json" '"claimant"'
refresh "geo/tv-boroughs.geojson" "LAD26CD"

GLOSS_DST="$PLUG/assets/data/glossary/rcvda.json"
GLOSS_SIB="$ROOT/../rcvda-glossary/build/rcvda/glossary.json"
mkdir -p "$(dirname "$GLOSS_DST")"
if [ -f "$GLOSS_SIB" ] && grep -q '"entries"' "$GLOSS_SIB"; then cp "$GLOSS_SIB" "$GLOSS_DST"; echo "glossary from sibling rcvda-glossary"; elif [ -f "$GLOSS_DST" ]; then echo "glossary: keeping bundled copy"; else echo "WARNING: no glossary bundled and no sibling rcvda-glossary found"; fi

mkdir -p "$ROOT/dist"
( cd "$ROOT/plugin" && rm -f "$ROOT/dist/rcvda-neet.zip" && zip -rq "$ROOT/dist/rcvda-neet.zip" rcvda-neet )
echo "Build complete: dist/rcvda-neet.zip"

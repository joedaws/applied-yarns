#!/usr/bin/env bash
# Regenerates static/og-vvell.png from og-vvell.svg.
# Needs: curl, unzip, rsvg-convert (librsvg).
set -euo pipefail
cd "$(dirname "$0")"

work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
mkdir -p "$work/fonts"

curl -fsSL -o "$work/cinzel.zip" \
  "https://gwfh.mranftl.com/api/fonts/cinzel?download=zip&subsets=latin&variants=600&formats=ttf"
curl -fsSL -o "$work/alegreya.zip" \
  "https://gwfh.mranftl.com/api/fonts/alegreya?download=zip&subsets=latin&variants=regular,italic&formats=ttf"
unzip -qo "$work/cinzel.zip" -d "$work/fonts"
unzip -qo "$work/alegreya.zip" -d "$work/fonts"

cat > "$work/fonts.conf" <<EOF
<?xml version="1.0"?>
<!DOCTYPE fontconfig SYSTEM "fonts.dtd">
<fontconfig>
  <dir>$work/fonts</dir>
  <cachedir>$work/fc-cache</cachedir>
</fontconfig>
EOF

FONTCONFIG_FILE="$work/fonts.conf" rsvg-convert \
  -w 1200 -h 630 og-vvell.svg -o ../../static/og-vvell.png
echo "wrote static/og-vvell.png"

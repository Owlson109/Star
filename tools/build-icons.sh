#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
# Original artwork: 1254 x 1254. Bright connected planet + orbit bounds:
# x=136..1129, y=228..1003; shift (-6,+11) centers their bounds at (626.5,626.5).
# Export only: preserve original artwork without repainting or recompression of source.
work_dir="$(mktemp -d)"
trap 'rm -rf "$work_dir"' EXIT
magick assets/icons/source.png -virtual-pixel edge -define distort:viewport=1254x1254+0+0 -distort AffineProjection '1,0,0,1,-6,11' +repage -alpha off "$work_dir/centered.png"
for size in 32 48 180 192 512; do
  magick "$work_dir/centered.png" -filter Lanczos -resize "${size}x${size}" "assets/icons/icon-${size}-v1.png"
done
# Fit the important motif within the maskable 40%-radius safe circle.
magick "$work_dir/centered.png" -filter Lanczos -resize 436x436 -virtual-pixel edge -define distort:viewport=512x512+0+0 -distort AffineProjection '1,0,0,1,38,38' +repage -alpha off assets/icons/icon-maskable-512-v1.png
magick "$work_dir/centered.png" -define icon:auto-resize=48,32,16 assets/icons/favicon-v1.ico

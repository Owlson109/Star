# 宇宙氣象台 · Cosmic Weather

Live site: https://owlson109.github.io/Star/

A static astronomy and Hong Kong weather site, deployed from `main` with GitHub Pages.

## Files

- `index.html`: page structure.
- `assets/styles.<hash>.css`: responsive presentation.
- `assets/app.<hash>.js`: navigation, weather, WebGL/Canvas rendering and image loading.
- `assets/catalog.<hash>.js`: astronomy catalogue and image URL map.
- `assets/images/`: original WebP/PNG images, extracted without recompression.

Files use content hashes so updated resources get new URLs. When editing a CSS/JS file, recalculate its hash, rename it, and update its reference in `index.html`. When editing an image, update the URL map and then version the catalogue script.

Images load when requested by the view. High-resolution textures are requested for zoomed planet views; moon detail photographs load on demand. Weather endpoints, browser preferences and application routing remain the same.

## Local preview

Run `python3 -m http.server 8765` in this directory and open `http://localhost:8765/`. Serve the entire directory over HTTP rather than opening the HTML alone.

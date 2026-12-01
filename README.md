# 宇宙氣象台 · Cosmic Weather

Live site: https://owlson109.github.io/Star/

A static astronomy and Hong Kong weather site, deployed from `main` with GitHub Pages.

## Files

- `index.html`: page structure.
- `assets/styles.<hash>.css`: responsive presentation.
- `assets/liquid-glass.<hash>.css`: shared glass surfaces, optical rims and responsive transparency.
- `assets/starfield.<hash>.svg`: static decorative star field.
- `assets/app.<hash>.js`: navigation, weather, WebGL/Canvas rendering and image loading.
- `assets/catalog.<hash>.js`: astronomy catalogue and image URL map.
- `assets/weather-ui.<hash>.js`: original animated weather and warning symbols, matched to HKO codes.
- `assets/images/`: original WebP/PNG images, extracted without recompression.

Files use content hashes so updated resources get new URLs. When editing a CSS/JS file, recalculate its hash, rename it, and update its reference in `index.html`. When editing an image, update the URL map and then version the catalogue script.

Images load when requested by the view. High-resolution textures are requested for zoomed planet views; moon detail photographs load on demand. Browser preferences and the existing astronomy navigation are preserved.

## Glass and sky

The navigation, planet information panels, weather cards, moon catalogue and dialogs share translucent shading and bright curved rims over a fixed star field. Outer cards use backdrop blur; nested tiles use transparent gradients without another blur layer. Narrow screens reduce the blur radius. Ten small star highlights fade slowly (six on phones); the field itself stays static. Highlights pause while the document is hidden or a dialog / planet viewer is open, and respect reduced-motion preferences. Opaque fallbacks cover browsers without backdrop filtering and reduced-transparency settings.

The planet selector uses independent edge gradients while horizontally scrolling; each gradient disappears at its corresponding end, and both disappear when all nine bodies fit.

The navigation's decorative glass background fades softly below the tabs instead of ending at a hard border. Only that background fades; navigation labels and controls remain fully opaque and interactive.

## Local preview

Run `python3 -m http.server 8765` in this directory and open `http://localhost:8765/`. Serve the entire directory over HTTP rather than opening the HTML alone.

## App icons

`manifest.webmanifest` provides standalone launch metadata and regular / maskable PNG icons. The original artwork is preserved in `assets/icons/source.png`. Run `bash tools/build-icons.sh` with ImageMagick installed to reproduce the exports. The Android maskable variant includes padding so the main planet and orbit remain within the 40% radius safe circle. No service worker or background weather task is added.

## Seven-day forecast

Hong Kong forecasts appear as seven compact horizontal cards below the local station readings. Each card uses the official `ForecastIcon` code for its animated symbol and weather caption. Click a date for the full forecast, wind, humidity and significant-rain probability in an animated dialog; dates can also be changed within that dialog. Narrow screens use a bottom sheet. Scrolling the cards does not change the selected planet.

Overflowing forecast edges blend into the glass card using separate, pointer-transparent gradient overlays. The scrolling content is not masked, and card surfaces do not transform on hover or touch, keeping their borders and date labels stable while animated weather symbols continue moving. A passive scroll listener and resize observer adjust each edge independently: the first / last date stays fully visible at the corresponding end, and both fades disappear when all seven dates fit. Feed refreshes preserve the position and recalculate the fades.

The existing Update button refreshes temperature, humidity, forecasts (`fnd`), current conditions (`rhrread`), local forecast (`flw`), warning summary (`warnsum`) and warning details (`warningInfo`) together. The list retains its scroll position and focus as responses arrive. Past forecast dates are excluded using Hong Kong time.

Warnings are a separate **current-warning** list, never predictions assigned to future days. Official names, rain/fire warning colours and tropical cyclone signal numbers are retained alongside original vector illustrations. Cancelled and expired warnings are excluded. Pre-No.8 announcements come from fresh `warningInfo`. A failed request, cached-only state or a check older than five minutes is explicitly labelled unconfirmed; a failed request never becomes “no warnings”. The check time and official issue/update/expiry times remain visible. No background polling or notifications are added.

Animations use CSS transforms and opacity, pause outside the viewport or while the page is hidden, and respect `prefers-reduced-motion`. SVG gradients use unique identifiers so simultaneous symbols do not conflict.

Warning symbols have stronger, distinct motion: rising fire embers, rain streaks and splashes, rotating cyclone trails, gusts, heat shimmer, ice particles, wave foam and falling debris. Warning cards add a slow moving highlight and a glowing rim while their text and signal badges remain still. Opening a weather dialog pauses the cards behind it; stale warning cards stop animating. The calmer daily forecast icons are unchanged.

Official references: [HKO API documentation](https://www.hko.gov.hk/en/weatherAPI/doc/files/HKO_Open_Data_API_Documentation.pdf), [HKO weather icon meanings](https://www.hko.gov.hk/tc/textonly/explain/wxicon.htm).

## Verification

Run `node tests/weather.cjs` for network-free checks of parsing, warning cancellation/expiry/freshness, severity matching, pre-No.8 handling, forecast presentation, escaping, combined refresh and focus/scroll retention. Test data is not used by the site.

## Installed shortcut updates

The page shell is checked without HTTP cache on launch and foreground restoration, with no polling. Changed asset URLs trigger one fresh navigation when no dialog, planet viewer or form is active. A session guard prevents reload loops; network errors leave the current page usable. The footer also provides a manual fresh-page button. Scroll gradients are recalculated on restoration. Previously installed pages must load this update once before they can perform these checks.

On iOS, the sticky navigation background uses an alpha gradient without a masked backdrop filter; labels stay on a separate foreground layer. Other glass panels retain their existing appearance.

The deprecated `apple-mobile-web-app-status-bar-style=black-translucent` setting is omitted, following [WebKit guidance](https://bugs.webkit.org/show_bug.cgi?id=317153#c2), to avoid opting into the translucent Home Screen status-bar treatment. iOS gets an opaque page background matching the top of the header. The header continues to use the reported safe-area inset (including zero); no fixed status-bar height is added. `viewport-fit=cover` and standalone launch remain enabled. Existing Home Screen icons may retain installation-time presentation settings, so remove and re-add the icon when testing this change. A page refresh alone cannot guarantee an update to the installed shell. Actual status-bar rendering requires an iPhone test.

On mobile layouts up to 760px, pull down at the top of a planet page to open the independent Earth observation page. The permanent planet entry card and observation header controls are omitted; drag cues appear only during interaction. Pulling down from the settled observation-page top also returns to the planet. Only a new vertical gesture beginning at the settled bottom returns to the previously selected planet; ordinary scrolling and momentum never navigate. Horizontal gestures and open dialogs are excluded. The observation page shows weather only. Earth composition, temperature records, wind, pressure, mission and orbital information remain on the planet page. The single data section moves between views, preserving existing feed and detail handlers. Desktop Earth data remains inline. Run `node tests/observations.cjs` for layout and gesture regression checks.

Mobile launches directly into Earth observations. Layer navigation follows boundary drags with a release cue and spring-back, then runs a 220ms outgoing and 560ms incoming transform/opacity transition. Repeated input is guarded; browser Back, resizing and backgrounding cancel transitions cleanly. Reduced-motion users switch immediately.

Layer labels automatically fade over 420ms after navigation; a new drag cancels any pending fade. Top and bottom return require a fresh touch starting after 180ms without scrolling; wheel navigation also requires a separate gesture after a 300ms gap.

The bottom return control uses a compact 76px minimum height with centered title and balanced two-line spacing. Drag cues fade in once when revealed and retain automatic fade-out; the transition direction follows the drag.

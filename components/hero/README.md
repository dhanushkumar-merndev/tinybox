# Gift opening

The server-rendered homepage includes a still of the open gift. On the first eligible homepage visit in a tab, an optional foreground dialog shows the closed box. The lid rises, three photo prints fan out, and a white flash starts at 2.04 seconds. At its peak the backdrop drops away and the open gift glides onto the hero picture, landing on it exactly. On the homepage the box then stays still while the lid and each print float on their own, built from separate layers in `public/studio/layers/`. Use **Replay unboxing** to see it again.

- `gift-scene.ts` loads the [Sculta GLB](../../models/tinybox-gift-box/README.md), textures the prints, lights the box and poses the lid and print groups using elapsed seconds.
- `reveal-player.tsx` loads Three.js and GSAP on demand. For viewports up to 760 CSS pixels or browsers without WebGL 2 it plays the silent 840 × 600 render at 24 fps. The CSS transition is applied separately to cover the full viewport.
- An inline script in `app/layout.tsx` runs while the HTML is parsed. On an eligible first Home visit it sets `data-intro` on `<html>`, and `styles/hero.css` then shows the closed dialog with the wrapped box before the first paint, so the page never shows first. The player removes the attribute once the dialog opens, or straight away when it won't play. If scripts never load, the cover fades out after 7 seconds. Keep the script's checks in step with `reveal-player.tsx`.
- Skip, Escape, wheel, touch scrolling, a hidden tab or reduced motion ends playback. Data saver and anchor navigation suppress automatic playback. Loading and playback failures release the dialog. The page is usable without animation.

## Refresh the renders

Copy the verified GLB into `public/models/gift-box.glb`. Run `pnpm render:gift` in the project root with Playwright Chromium and FFmpeg available. This recreates the wrapped and unwrapped WebP files, the hero layers in `public/studio/layers/` and `public/studio/opening.mp4` from the same Three.js scene. Check both screen sizes with `pnpm test:e2e` after making changes.

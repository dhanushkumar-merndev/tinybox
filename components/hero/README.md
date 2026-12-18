# Gift opening

The server-rendered homepage includes a still of the open gift. On the first eligible homepage visit in a tab, an optional foreground dialog shows the closed box. The lid rises, three photo prints fan out, and a single light transition at 2.04 seconds reveals the page by 3.2 seconds. Use **Replay unboxing** to see it again.

- `gift-scene.ts` loads the [Sculta GLB](../../models/tinybox-gift-box/README.md), textures the prints, lights the box and poses the lid and print groups using elapsed seconds.
- `reveal-player.tsx` loads Three.js and GSAP on demand. For viewports up to 760 CSS pixels or browsers without WebGL 2 it plays the silent 840 × 600 render at 24 fps. The CSS transition is applied separately to cover the full viewport.
- Skip, Escape, wheel, touch scrolling, a hidden tab or reduced motion ends playback. Data saver and anchor navigation suppress automatic playback. Loading and playback failures release the dialog. The page is usable without animation.

## Refresh the renders

Copy the verified GLB into `public/models/gift-box.glb`. Run `pnpm render:gift` in the project root with Playwright Chromium and FFmpeg available. This recreates the wrapped and unwrapped WebP files and `public/studio/opening.mp4` from the same Three.js scene. Check both screen sizes with `pnpm test:e2e` after making changes.

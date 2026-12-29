# HUEFORGE

Mix glossy paint with a palette knife and match the target. The game runs in the browser. No account, server-side game state, external API or database is required.

## Run locally

Use Node 20 and npm. The development build was tested with Node 20.20.2.

```sh
npm ci
npm run dev
```

Open <http://localhost:3000>. Choose **Start mixing** to begin the tutorial. On a trusted local network, run `npm run dev -- -H 0.0.0.0` and open port 3000 on the computer's LAN address from your phone. Device motion, offline installation, clipboard and native sharing may require HTTPS or localhost.

To test the production build, stop the development server first.

```sh
npm run lint
npx tsc --noEmit
npm test
npm run coverage
npm run build
npm start
```

Next.js 14.2.5 is pinned by the project brief. It has known security advisories. Before exposing a deployment to the public, upgrade to a supported patched release and repeat the checks.

## Play

1. Tap a pigment to add one equal drop. Add up to 16 drops in Classic. Each badge shows the count for its pigment.
2. Drag through the paint. With the keyboard, focus the canvas, use arrow keys or hold Space or Enter to swirl. Hold the eye button to remove lighting.
3. Reach 60% on the Mix meter and press **Done**. The color difference uses CIEDE2000. Earn one, two or three stars at 70%, 82% or 92% accuracy.
4. Open **Swatch Book** to find your best saved match for each color. Expand a swatch to see its recipe and export it. The game menu also opens Stats, Shop and Settings.

| Route       | What to try                                                                        |
| ----------- | ---------------------------------------------------------------------------------- |
| /           | Start mixing, read the guide or change theme                                       |
| /play       | Try Undo, Toss Half, Trash, Hint and Flat view                                     |
| /result     | Compare colors and recipes, replay, export or continue                             |
| /modes      | Pick a level, Classic, Timed, Limited, Blind, Daily, Endless, Palette, Duel or Zen |
| /swatchbook | Search, filter, expand and download swatches                                       |
| /pick       | Choose HSL values or sample a local image                                          |
| /compare    | Open a challenge link generated from a result                                      |
| /shop       | Buy and equip knives, canvas textures and paint finishes                           |
| /stats      | Review scores, streaks, color families and achievements                            |
| /settings   | Adjust controls, visual previews, audio, motion and quality or replay the tutorial |

## Implementation notes

- Inter is bundled through next/font. The font license is in app/Inter-LICENSE.txt. All user progress is local to the current browser profile and origin. Saves use versioned Zustand persist stores under **hueforge:v1:**. Clearing site data removes them. Reset progress requires confirmation.
- Three-channel Kubelka–Munk absorption is shared by recipe colors and both renderers. The supplied hard clamp loses saturated channel values, which makes the pure-pigment tests impossible. The selected calibration maps linear reflectance reversibly into 0.06–0.94 and uses unit pigment strengths. The inverse mapping restores the original color. Original pigment hex values and test limits are unchanged. Empty recipes are never scored.
- A fully opaque flat surface uses the true paint color. Thin edges let the paper show through. The GPU uses half-float textures, fixed simulation steps, filtered advection and asynchronous 24×24 sampling. The CPU reference uses conservative forward transport on a 128×128 grid and simplified lighting. The browser automatically switches to this renderer when WebGL2 or its float framebuffer probe fails.
- The recipe determines the score. A partially blended spot is not an estimate of the whole recipe. GPU interpolation and thickness capping can change the local pigment balance. The conservation test exercises the CPU reference.
- The production tray uses cached 160×160 shader renders to avoid compiling WebGL during startup. In development open **/play?tune=1** to regenerate the tray, inspect the renderer after the first drop, adjust paint settings and copy JSON. Tuning changes are local and do not rewrite production defaults.
- Seeds use FNV-1a and Mulberry32. Classic follows 100 levels. Limited caps are 6 through level 30, 8 through 60 and 10 thereafter. Daily uses the local calendar date with difficulty 3. The first successful round each day grants 10 extra coins. Shop tiers cost 30, 60 and 120 coins. Zen unlocks at 1,200 XP. Achievement thresholds are defined in lib/game/achievements.ts.
- Pick a Color estimates achievable accuracy using a bounded recipe search. The estimate is not a proof of global optimality. Image sampling stays in the browser. Share exports use native sharing when available, with a file download fallback. WebM export appears on supported browsers.

## Offline installation

Run the production build on HTTPS or localhost. Load once online and allow the service worker to finish installing. Use the browser's install action or Add to Home Screen. Reopen offline and look for the offline banner. The worker preloads the routes, App Router responses, fonts, pictures and hashed chunks. The asset list is generated at build time in app/offline-assets.json. Static files use cache-first lookup. Pages prefer the network with cached fallbacks. Game data stays separate from the worker cache.

Regenerate icons from the bundled artwork with `node scripts/icons.mjs`. Sharp is a development dependency. The worker registers only in production. When switching back to development, use another port or unregister the production worker first.

## QA checklist

- [x] Run lint, strict TypeScript, Vitest with V8 coverage and the production build.
- [x] Test the twelve pure pigments, mixture hue bounds, Lab conversions, published CIEDE2000 pairs and the solver.
- [x] Check seeded conservation, uniformity, replay, timing, adaptive grid thresholds and corrupted save isolation.
- [x] At 360 CSS pixels, check for horizontal overflow and controls smaller than 44 pixels on the main screens.
- [x] Complete the tutorial and a perfect Classic round. Confirm 100%, three stars, 140 XP, the daily bonus and a saved recipe.
- [x] Sample opaque Vermilion Red under Flat view and verify #E02424. Trigger context loss and recovery. Test the CPU fallback separately.
- [x] Export a 1080×1080 recipe PNG, a Swatch Book PNG and a decodable WebM recording in Chromium.
- [x] With the network disabled after installation, reload Home, start a tutorial, drop paint, visit Swatch Book and reopen all routes.
- [ ] On a mid-range Android phone, measure sustained swirl frame rate against 55 fps and verify Auto quality resizes without losing paint.
- [ ] Test install, safe areas, tilt permission, vibration and native sharing on physical mobile devices. Verify VoiceOver and TalkBack announcements.
- [ ] After updating the pinned framework, repeat mobile Lighthouse on the intended deployment, including a cold load with a 2.5-second LCP budget.

## Local verification results

The production build generated static pages for all ten game routes. The largest reported First Load JS was 125 kB on Play, below the 180 kB budget. Lazy renderer and export code is fetched separately. The 92 tests in 16 suites passed without skips. V8 line coverage was 86.06% for lib and 100% for lib/color. Lint and strict type checking passed.

| Mobile Lighthouse on local production | Performance | Accessibility | Best practices | SEO |   LCP |
| ------------------------------------- | ----------: | ------------: | -------------: | --: | ----: |
| Home, simulated throttling            |          94 |           100 |            100 | 100 | 2.8 s |
| Play, simulated throttling            |          95 |           100 |            100 | 100 | 2.7 s |
| Home, DevTools throttling             |          98 |           100 |            100 | 100 | 2.3 s |
| Play, DevTools throttling             |          99 |           100 |            100 | 100 | 1.5 s |

The simulated cold-load runs missed the LCP budget. With CPU and network throttling applied directly, both routes met it. These are individual headless Chromium lab measurements, not field data. The software WebGL driver emitted performance warnings during pixel readback. The 55 fps target needs hardware testing.

Additional Chromium checks passed for Blind peek, Timed minimum drops, Limited drop caps, Duel handoff, dark mode, reduced motion and desktop pointer movement. With site storage disabled, the game displayed a warning and continued in memory.

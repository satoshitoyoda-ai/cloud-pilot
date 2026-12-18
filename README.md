# Cloud Pilot v1.0

A five-stage cockpit game for a family iPad. It runs in a WebGL 2 browser and uses bundled Three.js r187, painted canvas instruments and synthesized Web Audio. It works in both orientations.

## Play

Pick Easy or Normal, tap an unlocked picture, then tap **Play**. Drag from anywhere to bank and aim. A longer drag turns farther. Lift your finger to level out. You can also drag with a mouse. Altitude is automatic.

Bring a robot near the ring. Star bolts fire automatically. Follow the arrows to find robots out of view. Dodge glowing paint balloons, catch heart balloons for a heart and fly through pairs of stars for twin bolts. Tap pause to change sound or music, return to the title or resume. Leaving the page pauses flight.

Follow the green bar to the stage boss. The pink bar shows remaining boss health. At half health a chime sounds, the bar turns orange and the boss speeds up. Clear a stage to unlock the next one. The fifth **Next** opens the celebration.

## Run locally

Serve this folder with any static web server, for example `python -m http.server 8785` run from this directory, then open port 8785 on localhost in a browser. No package installation is needed. The service worker needs localhost or HTTPS. Let the first visit finish installing before going offline. During development, unregister the worker and clear this game's cache to see edits under the same version.

## Tuning

| Stage | Boss | Waves | Easy HP | Normal HP |
|---|---|---:|---:|---:|
| Sunny Islands | Tangerine | 63 s | 206 | 274 |
| Canyon | Four Winds | 66 s | 210 | 278 |
| Storm | Drizzle | 69 s | 214 | 282 |
| Sunset | Sunwheel | 72 s | 218 | 286 |
| Space | Orbit | 75 s | 222 | 290 |

| Rule | Easy (default) | Normal |
|---|---|---|
| Hearts | 5, refill at zero | 5, retry at zero |
| Drone / boss aim radius, % of shorter side | 22.2 / 29 | 8.7 / 15.5 |
| Drone throw interval | 5.9 s | 3.65 s |
| First balloon flight | 3.35 s | 2.18 s |
| Boss volley | 2 every 5 s | 3 every 3.65 s |
| Target boss duration | 30–45 s | 45–75 s |

Grumpy bosses throw one more balloon at 73% of the original interval. Hits give 1.5 seconds of protection. Pickups alternate every 14 seconds starting at 10 seconds. A heart restores one up to five. Twin bolts double the five shots per second for 10 seconds. Each bolt takes one boss HP. Drones score 50, boss hits 10, pickups 100 and boss clears 500. Finish with 0–1 hits for three stars, 2–4 for two, or 5+ for one. Retries reset the stage score. The single localStorage key `cloudPilot.v1` holds the highest unlocked stage, best stars, mode and audio settings.

## Files and checks

- `index.html`, `style.css` and `plane.svg` provide the screens, touch targets, original plane art and family-site controls.
- `js/main.js` handles input, menus, rendering, resizing and adaptive quality. `js/game.js` holds the simulation and progress. `js/audio.js` generates the motor, effects and music.
- `js/sky.js`, `terrain.js`, `fleet.js` and `shapes.js` build the 3D world. `art.js`, `badges.js`, `panel.js` and `display.js` paint the cockpit, HUD and effects.
- `lib/` contains Three.js and its license. `manifest.json`, the three `icon-*.png` tiles and `sw.js` support home-screen launch and offline use.
- `window.__pilot` exposes state, stage, mode, hearts, score and bossHealth. Use `freeze()`, `setMode('normal')`, `startStage(3)`, `skipToBoss()`, `steer(x,y)` with inputs from −1 to 1, and `step(seconds)`. Pass false as the second step argument to skip drawing. Use `freeze(false)` to resume real time. The hook uses the same save as live play, so test in a separate browser profile.
- `measure()` draws one frame and waits for a one-pixel WebGL readback. It includes canvas drawing commands, excludes browser compositing and returns milliseconds, WebGL draw calls and triangles. Render scale is capped at 1.5 and 1.7 million pixels. Sustained slow frames reduce scale to 73% and keep about 55% of cloud instances.

## Release checklist

- [ ] Check all JS with `node --check`. Check the site blocks, license, privacy and local-only assets.
- [ ] Update the worker version for each new release. Check every runtime file in FILES, offline reload and upgrades without touching other games' caches.
- [ ] Play all stages in both modes. Verify pause, hide, retry, refill, pickups, best stars, reload, locks and celebration.
- [ ] Inspect landscape and portrait, including rotation, large touch targets and safe areas.
- [ ] On the family iPad, test Safari and home-screen launch, offline cold start, first-tap sound with silent mode on and off, both toggles, and audio after switching apps.
- [ ] Check sustained device frame rate, comfort and aiming with both age groups before publishing.


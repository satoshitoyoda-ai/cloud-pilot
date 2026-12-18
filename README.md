# Cloud Pilot v1.1.0

A five-stage cockpit game for a family iPad. WebGL 2, bundled Three.js r187, canvas instruments and synthesized Web Audio work in either orientation.

## Play

Choose **Easy (ages 3–5)** or **Normal (ages 6+)**, tap an unlocked stage, then tap **Play**. Drag to bank and aim. A longer drag turns farther. Lift to level out. A mouse works too. Altitude is automatic. Follow edge arrows and bring the sight near a robot to fire. Tap the round dashboard buttons to switch guns, even during a turn. Grey locks open as you clear stages.

Pop hovering formations, track zig-zaggers and catch the gold drone before it flies away. Armoured drones shed plates and need three hits. Intercept approaching divers or steer clear of their pink chevrons. Follow the star rings through the gap in the waves. Blue rings give a 1.35 s speed boost. Steer around landmarks or through the opening in the canyon arch.

A rising whistle and **!** announce an incoming throw. Move the tightening pink circle off the sight before the balloon arrives. A flying heart and paint splat mark damage. The shimmering windscreen protects you for 1.5 s. Catch heart balloons to restore one heart and double stars for **Super!** for 10 s. Pickups alternate from 9 s and repeat every 14 s, restarting at the boss.

Follow the green bar to the boss. Each impact drains the pink bar, leaving a brief white trail. Aim at the pulsing hatch below the face for **BULLSEYE!** and triple damage. The hatch opens for 2.4 s every 7 s starting at 3.5 s. Shots check the sight when fired. The main aim assist cannot select the hatch. At 75%, 50% and 25% the boss bounces and gets a patch. At half health it turns grumpy, moves faster and throws rotating spreads. Below 15% it gets dizzy. Defeat it to unlock the next stage. The fifth **Next** opens the celebration.

Pause to change sound or music, return to the title or resume. Leaving the page pauses flight.

## Run locally

Serve this folder with any static web server, for example `python -m http.server 8785` run from this directory, then open port 8785 on localhost in a browser. No package installation is needed. The service worker needs localhost or HTTPS. Let the first visit finish installing before going offline. During development, unregister the worker and clear this game's cache to see edits under the same version.

## Tuning

| Stage | Boss | Steer around | Waves | Easy HP | Normal HP |
|---|---|---|---:|---:|---:|
| Sunny Islands | Tangerine | Lighthouse stacks | 43 s | 135 | 183 |
| Canyon | Four Winds | Stone arches | 44 s | 137 | 185 |
| Storm | Drizzle | Flashing clouds | 45 s | 139 | 187 |
| Sunset | Sunwheel | Floating rocks | 46 s | 141 | 189 |
| Space | Orbit | Asteroids | 47 s | 143 | 191 |

| Rule | Easy | Normal |
|---|---|---|
| Hearts | 5, refill at zero | 5, retry at zero |
| Diver / obstacle | Wobble only | One heart, obstacles spare the last |
| Drone / boss aim radius, % of shorter side | 22.2 / 29 | 8.7 / 15.5 |
| Hatch radius, % of shorter side | 7.7 | 4.2 |
| Ring tolerance, % of shorter side | 18.5 | 13.7 |
| Wind-up / first balloon flight | 1 / 3.05 s | 0.7 / 2.28 s |
| Boss volley | 2 every 5.4 s | 3 every 4.85 s |
| Starting gun boss target | 20–30 s | 30–45 s |

A drone attempts a throw every 4.25 s outside the ring break. Popping the thrower interrupts its wind-up. Boss spreads add one balloon at half health, with 79% of the original interval and occasional early follow-ups. Balloon hits use a 7.8% radius. Flight speed is 18 world units per second or 39 during boosts.

| Gun | Earned | Interval | Boss damage | Super! |
|---|---|---:|---|---|
| Star Blaster | Start | 0.20 s | 1 per bolt | Twin bolts |
| Triple Star | Clear 1 | 0.34 s | 1.76 centre, side bolts seek drones | Five-way fan |
| Rainbow Beam | Clear 2 | 0.20 s tick | 1.32 per tick | Wider, 1.72 per tick |
| Firework Rockets | Clear 3 | 0.94 s | 5.1 within 19% of short side | Two rockets |

Pops within 1.5 s build a multiplier up to ×5. Base scores are 50 for a drone and 500 for gold. A clean main balloon dodge or evaded dive earns 15. Pickups and rings give 100 each, plus 500 for all five rings. Boss hits score 10 or 30 for a bullseye, plus 500 on defeat. Finish with 0–1 hits for three stars, 2–4 for two or 5+ for one. Retries reset stage score. The existing `cloudPilot.v1` save holds the highest unlocked stage, best stars, mode, audio settings and zero-based `gun`. Old saves default to Star Blaster. Available guns follow the highest unlocked stage.

## Files and checks

- `index.html`, `style.css` and `plane.svg` provide the screens, touch targets, original plane art and family-site controls.
- `js/main.js` handles input, menus, rendering, resizing and adaptive quality. `js/game.js` holds the simulation and progress. `js/audio.js` generates the motor, effects and music.
- `js/sky.js`, `terrain.js`, `fleet.js` and `shapes.js` build the 3D world. `art.js`, `badges.js`, `panel.js` and `display.js` paint the cockpit, HUD and effects.
- `lib/` contains Three.js and its license. `manifest.json`, the three `icon-*.png` tiles and `sw.js` support home-screen launch and offline use.
- `window.__pilot` exposes state, stage, mode, hearts, score, bossHealth, gun and combo. Use `freeze()`, `setMode('normal')`, `startStage(3)`, `skipToBoss()`, `steer(x,y)` with inputs from −1 to 1, and `step(seconds)`. Use `selectGun(0)` through `selectGun(3)` or an exact gun name. Locked choices return false. Use `openWeakSpot()` in a boss fight and inspect `game.coreU` and `game.coreV` for the hatch location. Pass false as the second step argument to skip drawing. Use `freeze(false)` to resume real time. The hook uses the same save as live play, so test in a separate browser profile.
- `measure()` draws one frame and waits for a one-pixel WebGL readback. It includes canvas drawing commands, excludes browser compositing and returns milliseconds, WebGL draw calls and triangles. Render scale is capped at 1.5 and 1.7 million pixels. Sustained slow frames reduce scale to 73% and keep about 55% of cloud instances.

## Release checklist

- [ ] Check all JS with `node --check`. Check the site blocks, license, privacy and local-only assets.
- [ ] Update the worker version for each new release. Check every runtime file in FILES, offline reload and upgrades without touching other games' caches.
- [ ] Play all stages in both modes. Verify pause, hide, retry, refill, pickups, best stars, reload, locks and celebration.
- [ ] Inspect landscape and portrait, including rotation, large touch targets and safe areas.
- [ ] On the family iPad, test Safari and home-screen launch, offline cold start, first-tap sound with silent mode on and off, both toggles, and audio after switching apps.
- [ ] Check sustained device frame rate, comfort and aiming with both age groups before publishing.

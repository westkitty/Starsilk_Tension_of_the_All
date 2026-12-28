# STARSILK — THE TENSION OF THE ALL: verification report

**Artifact:** `Starsilk_The_Tension_of_the_All.html`, 76705 bytes
**SHA-256:** `d23721695b7da154f6d8e4fdb305bf10a4af29238c4a40fbb13cbdc944964f68`
**Not tested:** a real GPU, MacBook Air, Android phone, Safari or Firefox. Sound was checked by state and levels, not by ear.

## Results

All 65 checks passed on this exact file, opened from disk with the network off, in Chromium 159 (`evidence/verify.txt`).

| Area | What was shown |
| --- | --- |
| Reveal | Hold on the scene, hold on the button, Space, touch and toggle all open the star. Release returns to 0. Camera change across the reveal: 0. At one frozen instant the picture returns pixel for pixel |
| Collapse | Needs two deliberate presses. The filament has gone before infall starts. The radius never grows. Star to darkness takes 2.6 s. Return restores camera and star without a reload |
| Journey | One uninterrupted real-time run with real clicks took 3 min 16 s to free exploration, with no page errors (`evidence/realtime_journey.txt`). That run used the Canvas 2D renderer so the clock would be honest on this machine |
| Ending | Exact text: THE STARS DON'T BURN. THEY SURRENDER. It holds, fades, and steering continues |
| Same scene everywhere | Low, medium, high and Canvas 2D give identical state and camera. Reduced motion gives the same sequence on a gentler path |
| Sound | Nothing before a gesture. Suspends on pause, mute and hidden tab. Five journeys kept one graph of 112 nodes. Levels are zero after the collapse |
| Fallback | No WebGL2, shader failure and context loss all continue in Canvas 2D. WebGL2 resumes after a restored context |
| Layout | 844x390, 390x844 and 320x568: controls stay on screen, targets at least 44 px high |

Touch, phone sizes, rotation and hidden tab were **emulated**. One pointer check failed once in an earlier run on this file: the loaded test machine took more than 420 ms to begin a drag, which the app treats as a hold. The check now measures that delay and retries; it passed in three later runs.

## Performance measured here

This machine has no GPU, so WebGL ran on the CPU. These WebGL figures do not predict a real device.

| Renderer, 1280x720 | Opening | Star fills view | Reveal |
| --- | --- | --- | --- |
| Canvas 2D | 16.7 ms (60 FPS) | 16.7 ms | 16.7 ms, p95 33.4 ms |
| WebGL2 low, on CPU | 200 ms | 350 ms | 617 ms |

*Eye of the Storm* did not produce five frames within a 40 s limit on the same CPU renderer, so Starsilk is the lighter of the two here. Automatic quality lowers resolution, then detail, when frames exceed 21.5 ms, and raises them slowly. This was tested with synthetic frame times.

## Sources and reuse

No reference was modified.

| Source | Decision |
| --- | --- |
| *Eye of the Storm* (SHA-256 `592565604ff9…9c04`, matches its baseline record) | Reference: craft bar and engineering pattern (fixed step, adaptive scale, one audio graph). No code or look copied |
| Compendium Starsilk plates (`3518354f…`, `b5dfa58c…`, `30ccc8ed…`, `3802c5ad…`) | Reference: flat ribbon, cyan edges, dark blue body, irregular bars. Not embedded |
| `Starsilk-The-Living-All` `starsilkRibbon.ts` at `eff7a04a` | Adapted: seeded random and barcode band function |
| `lensingPass.ts`, `astronomicalMaterials.ts`, same repository | Reference: lensing and limb-darkening approach, rewritten |
| `STARSILK-_Unmaking`, `Starsilk-War-Across-the-All` | Reference for canon wording. War's sine bars and additive neon rejected |
| Ignition Key, canon ledger, quality baseline, Visual Bible | Governing constraints |
| Owner's private reuse catalog | Painted black-hole and collapse images rejected: not interactive, and large |

**Could not read:** two of the owner's private references. The donor code is from the owner's own repositories, which carry no licence file.

## Canon notes

- The collapse carries a "Simulation, not canon" label throughout. The reveal is captioned as an equilibrium held by a filament and explains no scanner or device.
- The wide view is a composition, not a map. Each strand passes through one star and none joins two.
- The fine strands inside the star, the convection wall and the river of stars are visual interpretation.
- After a collapse and return, a faint trace of the filament stays visible in the star. This is a viewing effect, not an event.

## Known limits

- The lensing, collapse timing and stellar interior are artistic approximations.
- With no hold, the journey waits at the star; it never opens it for the visitor.
- Fonts come from the device, so lettering differs slightly between Mac and Android.

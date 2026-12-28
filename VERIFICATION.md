# STARSILK — THE TENSION OF THE ALL: verification report

**Artifact:** `Starsilk_The_Tension_of_the_All.html`, 123452 bytes
**SHA-256:** `efeb1b5fe018c51f0f435180f203b41d2a2dfccd3e8150d44466d0e9e52fedd3`
**Not tested:** a real GPU, MacBook Air, Android phone, Safari or Firefox. Sound was checked by state and levels, not by ear.

## Results

All 67 checks passed on this exact file, opened from disk with the network off, in Chromium 159 (`evidence/verify.txt`).

| Area | What was shown |
| --- | --- |
| Reveal | Hold on the scene, hold on the button, Space, touch and toggle all open the star. Release returns to 0. Camera change across the reveal: 0. At one frozen instant the picture returns pixel for pixel |
| Collapse | Needs two deliberate presses. The filament has gone before infall starts. The radius never grows. Star to darkness takes 2.6 s. Return restores camera and star without a reload |
| Journey | One uninterrupted real-time run with real clicks took 3 min 9 s to free exploration, with no page errors (`evidence/realtime_journey.txt`). That run used the Canvas 2D renderer so the clock would be honest on this machine |
| Ending | Exact text: THE STARS DON'T BURN. THEY SURRENDER. It holds, fades, and steering continues |
| Same scene everywhere | Low, medium, high and Canvas 2D give identical state and camera. Reduced motion gives the same sequence on a gentler path |
| Sound | Nothing before a gesture. Suspends on pause, mute and hidden tab. Five journeys kept one graph of 112 nodes. Levels are zero after the collapse |
| Fallback | No WebGL2, shader failure and context loss all continue in Canvas 2D. WebGL2 resumes after a restored context |
| Layout | 844x390, 390x844 and 320x568: controls stay on screen, targets at least 44 px high. No control overlaps another at 8 window sizes from 320x568 to 1920x1080 |
| Frame pacing | Drawn motion is blended between simulation steps. With emulated display clocks, repeated frames at 144 Hz fell from 168 of 287 to 1 of 287, and at 75 Hz from 30 to 1 of 149 |
| Resources | Four full WebGL journeys kept the same textures, buffers, programs and DOM size, with a flat heap |

Touch, phone sizes, rotation and hidden tab were **emulated**. Before the visual pass, the unmodified file failed two of its 65 checks on the loaded test machine: the pointer drag (a slow harness is read as a hold) and the four-renderer comparison. Both pass on this file; the cause of the second earlier failure was not found.

## Performance measured here

This machine has no GPU, so WebGL ran on the CPU. These WebGL figures do not predict a real device.

| Canvas 2D, 1280x720 | Opening | Star fills view | Reveal |
| --- | --- | --- | --- |
| Before the visual pass | 16.7 ms | 16.7 ms | 16.7 ms, about 59 FPS average |
| This version | 16.7 ms | 16.7 ms | 16.7 ms median, p95 33.4 ms, about 48 FPS average |

Cost of one WebGL2 frame on the CPU, medium quality, 1280x720. Only the comparison means anything; runs vary by roughly 15%. Measured just before the last small changes to brightness and arch width.

| | Opening | Star | Open star | Close inside | Infall | The All |
| --- | --- | --- | --- | --- | --- | --- |
| Before | 179 ms | 246 ms | 568 ms | 1359 ms | 247 ms | 146 ms |
| This version | 213 ms | 275 ms | 534 ms | 1092 ms | 258 ms | 202 ms |

The heaviest views became cheaper; the lightest ones cost more. The statement below was measured on the earlier version.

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
| Marcellus typeface, Astigmatic (`@fontsource/marcellus`) | Embedded unmodified. SIL Open Font License 1.1, text in `source/fonts/OFL.txt` |

**Could not read:** two of the owner's private references. The donor code is from the owner's own repositories, which carry no licence file.

## Canon notes

- The collapse carries a "Simulation, not canon" label throughout. The reveal is captioned as an equilibrium held by a filament and explains no scanner or device.
- The wide view is a composition, not a map. Each strand passes through one star and none joins two.
- The ring around the dark body is drawn as bent background light with a fading ember. Nothing is thrown outward: the ripple after the collapse only distorts the picture.
- The pulses along the filament, the motes drawn to it and the wave crossing the river of stars are visual interpretation.
- The fine strands inside the star, the convection wall and the river of stars are visual interpretation.
- After a collapse and return, a faint trace of the filament stays visible in the star. This is a viewing effect, not an event.

## Known limits

- The lensing, collapse timing and stellar interior are artistic approximations.
- With no hold, the journey waits at the star; it never opens it for the visitor.
- The Canvas 2D fallback has no plasma arches, lensing or bloom.
- Reduced motion removes the infall tremor, the settling ripple and interface animation; the sky, star and sparks still move.

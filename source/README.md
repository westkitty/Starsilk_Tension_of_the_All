# STARSILK — THE TENSION OF THE ALL: source

`node build.js` joins these into `Starsilk_The_Tension_of_the_All.html`. No dependencies.

The output goes to the repository root. Run commands from `source/`.

| File in `src/` | Holds |
| --- | --- |
| `sim.js` | fixed 1/60 s step, state machine, camera path, reveal and collapse parameters. No DOM, no clock |
| `field.js` | seeded stars, strands and filament curve |
| `shaders.js` | star, interior, arches, sparks, collapse, world, ribbon, threads, post |
| `gl.js` | WebGL2 renderer and the three quality profiles |
| `flat.js` | Canvas 2D renderer driven by the same state |
| `audio.js` | synthesised sound, one graph |
| `app.js` | input, interface, adaptive quality, lifecycle |
| `index.html` | markup and styles |
| `../fonts/` | Marcellus and its licence, embedded by the build |

`node test/verify.js` runs the checks; add group names, such as `pointer,layout`, to run some of them (needs Playwright and Chromium). URL options: `#q=low`, `#q=medium`, `#q=high`, `#flat`.

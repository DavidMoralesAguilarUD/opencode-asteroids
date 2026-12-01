# AGENTS.md

Vanilla HTML5-canvas Asteroids clone. No `package.json`, dependencies, bundler, build step, tests, lint, or CI. `index.html` loads `game.js` as a classic global script; `README.md` is Spanish prose only.

## Run and verify

- Open `index.html` directly in a browser, or run `npx serve .` (documented in README).
- No automated checks exist; verify changes in-browser. Smoke path: rotate/thrust/fire, destroy large → medium → small asteroids, score/level/lives update, death respawns with blink, game over restarts with Space.

## `game.js` structure

- Single non-module file, no imports/exports. Order: input → utils → entities (`Bullet`, `Asteroid`, `Ship`, `Particle`) → game state → `update`/`draw` → `requestAnimationFrame` loop.
- Fixed 800×600 logical space (`W`, `H`); movement wraps via `wrap()`. Collisions use plain Euclidean `dist()` and do not account for wrap across edges.
- State machine: `playing` | `dead` | `gameover`. `dead` uses a 2s `deadTimer`; `gameover` restarts on `pressed('Space')`.
- Asteroid `size` is 1–3 and indexes `RADII`, `SPEEDS`, `POINTS`; all three are parallel arrays with index 0 unused. Keep them in sync.
- Input is keyed by `KeyboardEvent.code` (`ArrowLeft`, `Space`, …). `pressed()` consumes one-shot input; `keys[]` tracks held keys.
- Frame delta is clamped to 50ms in `loop()`; all physics must scale by `dt`.

## Conventions and gotchas

- Comments and all player-facing strings are Spanish; keep new ones Spanish.
- README mentions power-ups and a "estrella fugaz" asteroid, but `game.js` implements neither. Treat code as the source of truth; update README if these are added.
- Canvas size is duplicated: `W`/`H` in `game.js` and the `<canvas width/height>` in `index.html`. Update both when resizing.
- No generated files or artifacts; edit source files directly.

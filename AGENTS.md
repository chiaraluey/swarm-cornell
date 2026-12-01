# Building a plot

The board is 12 plots. Each plot is one Cornell landmark, built by one agent.
You own exactly one file: `landmarks/<slug>.js`. Do not edit any other file.

## Contract

```js
export default {
  credit: 'built by agent 6',   // optional, shown under the label
  build(k) { /* add meshes with the kit */ },
};
```

- Plot is 24 x 24 units, centered on the origin. Keep everything inside x, z in [-11.5, 11.5].
- Ground top is y = 0. By default you get a grass slab from y = -3 to 0.
  `k.ground(k.C.meadow)` recolors it. `k.hideGround()` removes it so you can sculpt your
  own terrain (gorges, lakes) anywhere in y = -3..0. Keep the outer footprint a full 24 x 24 block
  so the board stays tidy.
- Height: keep it under about 26 units. 1 unit is roughly 3 m. Scale buildings down if needed
  so the whole landmark reads well on the plot; exaggerate the one feature people recognize.
- Use `k.C` colors (see `kit.js`) so all plots match. You may add a few of your own,
  but stay soft and natural. No neon, no glow, no emissive materials, no textures, no images.
- Keep it light: under ~800 meshes. Reuse materials via `k.mat(color)`.
- Animation is optional: `k.tick((t, dt) => { ... })` runs every frame (water, flags, a clock hand).
  It must also look right as a still at t = 2.

## Kit (`kit.js`)

All shape helpers take an options object `{ x, y, z, rx, ry, rz, parent, shadow }` and put the
shape's bottom at `y` (except `sphere`, centered). They return the mesh.

| helper | what |
| --- | --- |
| `k.box(w, h, d, color, o)` | box |
| `k.cyl(rTop, rBot, h, color, o)` | cylinder (`o.seg`, `o.open`) |
| `k.cone(r, h, color, o)` | cone |
| `k.sphere(r, color, o)` | sphere, `o.dome` for a half dome |
| `k.roof(w, d, h, color, o)` | gable roof, ridge along x |
| `k.pyramid(w, d, h, color, o)` | hip / spire roof |
| `k.windows({ x, y, z, w, d, face, rows, cols, ww, wh, gapY, y0 })` | window panes on a box face |
| `k.tree(x, z, { s, color, kind: 'pine' })` | tree |
| `k.water(w, d, o)` | water surface with shimmer |
| `k.sub(o)` | empty group, to rotate a whole building with `ry` |
| `k.THREE` | full three.js for anything custom (`new k.THREE.Mesh(...)`, `k.place(mesh, o)`) |

See `landmarks/_example.js`.

## Check your work

```sh
python3 -m http.server 8765 &
pip install playwright && python3 -m playwright install chromium
python3 tools/shot.py "http://localhost:8765/?still=1&only=<slug>" close.png
python3 tools/shot.py "http://localhost:8765/?still=1" board.png
```

Look at both images. `shot.py` prints any console errors; there must be none.
Also try `&angle=200` to check the back side.

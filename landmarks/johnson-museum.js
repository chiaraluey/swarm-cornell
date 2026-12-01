// Herbert F. Johnson Museum of Art (I.M. Pei, 1973): a tall board-formed concrete
// tower and a cantilevered fifth-floor "bridge" over an open-air sculpture court,
// on the knoll at the north end of Libe Slope.
export default {
  credit: 'built by agent 3',
  build(k) {
    const { C, THREE } = k;
    const CON = 0xcfc8bb, LINE = 0xbdb5a7, SOFFIT = 0xc9a987, DARK = C.window;

    // Terrain: crest of Libe Slope, falling away to the west (-x).
    k.hideGround();
    const prof = new THREE.Shape();
    prof.moveTo(-12, -3); prof.lineTo(12, -3); prof.lineTo(12, 0); prof.lineTo(-5.5, 0); prof.lineTo(-12, -2.2); prof.closePath();
    const tg = new THREE.ExtrudeGeometry(prof, { depth: 24, bevelEnabled: false });
    tg.translate(0, 0, -12);
    const terr = k.place(new THREE.Mesh(tg, k.mat(C.grass)), {});
    terr.userData.noShadow = true;
    const gy = (x) => (x >= -5.5 ? 0 : -2.2 * (-5.5 - x) / 6.5);

    const b = k.sub({ x: 1 });
    const o = (x, y, z, e = {}) => ({ x, y, z, parent: b, ...e });
    // Concrete block with board-form lift lines wrapped around it.
    const slab = (w, h, d, x, y, z, y0 = y + 1.3) => {
      k.box(w, h, d, CON, o(x, y, z));
      for (let yy = y0; yy < y + h - 0.4; yy += 1.3) k.box(w + 0.04, 0.05, d + 0.04, LINE, o(x, yy, z, { shadow: false }));
    };

    // Lower galleries (podium); the sculpture court sits on its roof.
    slab(8.1, 6.4, 5.6, -2.95, -1, -0.2, 1.3);
    slab(4.4, 5.4, 1.4, -1.1, 0, 3.3);
    // Left piers holding the bridge.
    slab(1.9, 9.7, 1.6, -4.85, 0, 2.8);
    slab(1.9, 9.7, 1.6, -4.85, 0, -2.8);
    // Fifth-floor bridge, cantilevered west past the piers.
    k.box(9.9, 3.3, 7.2, CON, o(-2.55, 9.6, 0));
    k.box(9.94, 0.05, 7.24, LINE, o(-2.55, 12.0, 0, { shadow: false }));
    // Warm coffered soffit under the bridge.
    k.box(9.7, 0.04, 7.0, SOFFIT, o(-2.55, 9.56, 0, { shadow: false }));
    for (let x = -7.1; x < 1.1; x += 0.75) k.box(0.16, 0.34, 7.0, SOFFIT, o(x, 9.24, 0, { shadow: false }));
    for (const z of [-2.4, 0, 2.4]) k.box(9.7, 0.34, 0.16, SOFFIT, o(-2.55, 9.24, z, { shadow: false }));
    // Ribbon window and the row of deep slots above it, front (south) and west.
    k.box(6.0, 0.7, 0.1, C.glass, o(-0.9, 10.3, 3.6, { shadow: false }));
    k.box(6.0, 0.08, 0.3, CON, o(-0.9, 10.98, 3.65));
    for (let i = 0; i < 6; i++) k.box(0.62, 0.42, 0.1, DARK, o(-3.4 + i * 1.0, 11.3, 3.58, { shadow: false }));
    k.box(0.1, 0.7, 5.6, C.glass, o(-7.5, 10.3, 0, { shadow: false }));
    for (let i = 0; i < 5; i++) k.box(0.1, 0.42, 0.62, DARK, o(-7.53, 11.3, -2.4 + i * 1.2, { shadow: false }));
    k.box(6.0, 0.7, 0.1, C.glass, o(-2.5, 10.3, -3.6, { shadow: false }));

    // Tower: two slabs, full height, split by a dark vertical reveal.
    slab(2.8, 14.3, 7.2, 2.5, 0, 0);
    slab(3.6, 13.9, 6.6, 5.7, 0, 0);
    k.box(0.14, 7.8, 0.12, DARK, o(3.9, 3.8, 3.36, { shadow: false }));
    k.box(0.14, 7.8, 0.12, DARK, o(3.9, 3.8, -3.36, { shadow: false }));
    // Glazing where the tower meets the open court.
    for (const z of [-1.6, 1.6]) k.box(0.1, 3.2, 0.9, C.glass, o(1.08, 5.8, z, { shadow: false }));
    k.windows({ x: 5.7, y: 0, z: 0, w: 3.6, d: 6.6, face: 'right', rows: 1, cols: 3, ww: 0.35, wh: 1.4, y0: 7, parent: b });

    // Entrance: recessed glass doors under the bannered block, steps to the plaza.
    k.box(2.6, 1.7, 0.1, DARK, o(-1.1, 0, 4.02, { shadow: false }));
    k.box(0.9, 1.4, 0.06, C.glass, o(-1.1, 0, 4.08, { shadow: false }));
    k.box(4.5, 0.3, 0.3, CON, o(-1.1, 1.7, 4.05));
    [[C.roofRed, -2.45], [C.cream, -1.1], [C.gold, 0.25]].forEach(([c, x]) => k.box(1.0, 2.3, 0.06, c, o(x, 2.5, 4.03)));
    for (let i = 0; i < 4; i++) k.box(3.4, 0.12 * (4 - i), 0.35, C.concrete, o(-1.1, 0, 4.15 + i * 0.35));
    k.box(1.3, 1.6, 0.08, C.glass, o(-3.6, 0, 2.6, { shadow: false }));
    // Lower-level window band facing the lake.
    k.box(0.1, 0.8, 4.8, C.glass, o(-7.03, 0.25, -0.2, { shadow: false }));

    // Sculpture court on the podium roof.
    k.box(8.0, 0.06, 5.5, C.path, o(-2.95, 5.4, -0.2));
    k.box(0.15, 0.45, 5.5, CON, o(-6.95, 5.4, -0.2));
    k.box(5.2, 0.45, 0.15, CON, o(-4.4, 5.4, -2.95));
    k.cyl(0.25, 0.25, 0.5, C.limestone, o(-2.3, 5.46, -1.2, { seg: 10 }));
    k.sphere(0.32, C.granite, o(-2.3, 6.28, -1.2, { seg: 10 }));
    k.box(0.5, 0.35, 0.5, C.limestone, o(-0.4, 5.46, 0.8));
    k.box(0.12, 1.2, 0.12, C.copper, o(-0.4, 5.81, 0.8, { rz: 0.3 }));

    // ---- Grounds (world coords) ----
    const flat = (w, d, x, z, c = C.path) => k.box(w, 0.05, d, c, { x, y: 0, z, shadow: false });
    flat(10, 3.4, 0.5, 6.3);            // entry plaza
    flat(17, 1.4, 3, 9.6);              // walkway to the Arts Quad
    flat(1.4, 23, 10.6, 0);             // University Ave sidewalk
    flat(1.2, 5, 9.5, -8.5, C.path);    // path to the garden
    const person = (x, z, c, y = 0, ry = 0) => {
      const g = k.sub({ x, y, z, ry });
      k.cyl(0.11, 0.15, 0.48, c, { parent: g, seg: 7 });
      k.sphere(0.1, C.cream, { y: 0.58, parent: g, seg: 8 });
      return g;
    };
    const bench = (x, z, ry = 0) => {
      const g = k.sub({ x, z, ry });
      k.box(1.1, 0.08, 0.35, C.wood, { y: 0.22, parent: g });
      k.box(1.1, 0.3, 0.06, C.wood, { y: 0.3, z: -0.16, parent: g });
      for (const s of [-0.45, 0.45]) k.box(0.08, 0.22, 0.3, C.granite, { x: s, parent: g });
    };
    const lamp = (x, z) => {
      k.cyl(0.05, 0.07, 1.8, C.black, { x, z, seg: 6 });
      k.sphere(0.14, C.cream, { x, y: 1.88, z, seg: 8 });
    };
    for (const x of [-3, 2, 7]) lamp(x, 10.6);
    for (const z of [-6, -1, 4]) lamp(11.5 - 0.15, z);
    bench(-2.5, 8.6, 0); bench(5.2, 8.6, 0); bench(9.6, 2, -Math.PI / 2);

    // Red steel sculpture on the lawn by the tower, and the orange stair-and-disc piece to the west.
    const red = k.sub({ x: 9.2, z: 5.6 });
    k.box(0.5, 0.1, 0.5, C.granite, { parent: red });
    k.box(0.18, 1.1, 0.5, C.cornellRed, { parent: red, rz: 0.5, x: 0.2 });
    k.box(0.18, 0.9, 0.5, C.cornellRed, { parent: red, rz: -0.7, x: -0.1, y: 0.4 });
    const sx = -7.6, sy = gy(-7.6);
    k.box(1.4, 0.06, 1.0, C.white, { x: sx, y: sy - 0.02, z: 6.5 });
    for (let i = 0; i < 4; i++) k.box(0.25, 0.18 * (i + 1), 0.6, C.treeAutumn, { x: sx - 0.45 + i * 0.25, y: sy, z: 6.4 });
    k.cyl(0.6, 0.6, 0.06, C.granite, { x: sx + 0.5, y: sy + 0.62, z: 6.6, rx: Math.PI / 2, rz: 0.3, seg: 18 });

    // Japanese garden of the 2011 wing on the north side.
    k.box(7.5, 0.3, 4.2, C.stone, { x: 1.5, y: 0, z: -7.4 });
    k.box(7.1, 0.06, 3.8, C.paper, { x: 1.5, y: 0.3, z: -7.4, shadow: false });
    for (const [x, z, r] of [[-0.6, -8, 0.4], [-0.2, -7.6, 0.25], [2.8, -6.8, 0.35], [3.6, -8.4, 0.22]]) k.sphere(r, C.granite, { x, y: 0.32, z, seg: 6 });
    k.tree(1.2, -8.6, { s: 0.45, kind: 'pine', color: C.treeDark, y: 0.3 });
    k.box(7.5, 0.12, 0.4, C.stone, { x: 1.5, y: 0, z: -9.7 });

    // Trees on the slope and around the edges.
    for (const [x, z, s, c, kind] of [
      [-9.5, -9, 1.1, C.treeDark, 'pine'], [-10.5, -4.5, 1.0, C.tree], [-8.8, 1.5, 0.9, C.treeAutumn],
      [-10.3, 9.5, 1.1, C.treeDark, 'pine'], [-6.5, 10.5, 0.8, C.tree], [8.5, -10, 0.9, C.tree],
      [-5.8, -10.2, 0.9, C.treeGold], [10.6, 11, 0.7, C.treeDark, 'pine'],
    ]) k.tree(x, z, { s, color: c, kind, y: gy(x) - 0.05 });

    // Visitors.
    person(-1.2, 6, C.slate, 0); person(0.2, 6.8, C.roofRed, 0); person(2.4, 7.1, C.copper);
    person(9.0, 4.6, C.gold); person(-2.4, -0.6, C.slate, 5.46);
    person(-4.6, 1.4, C.brickDark, 5.46, -Math.PI / 2); person(-4.6, 0.6, C.cream, 5.46);
    person(-2.5, 8.75, C.slate, 0.1); person(2.0, -6.0, C.treeDark, 0);
    const walkers = [person(0, 9.4, C.cornellRed), person(10.5, 0, C.slate)];
    // Swallows circling the tower.
    const birds = [0, 2.4].map((ph) => {
      const g = k.sub({ y: 16 });
      k.box(0.12, 0.08, 0.36, C.black, { parent: g, shadow: false });
      const wings = [-1, 1].map((s) => {
        const w = k.sub({ parent: g, y: 0.06 });
        k.box(0.34, 0.03, 0.16, C.black, { parent: w, x: s * 0.17, shadow: false });
        return w;
      });
      return { g, wings, ph };
    });
    k.tick((t) => {
      for (const { g, wings, ph } of birds) {
        const a = t * 0.35 + ph;
        g.position.set(2 + Math.cos(a) * 7, 14.9 + Math.sin(a * 2) * 0.4, Math.sin(a) * 7);
        g.rotation.y = -a;
        const f = Math.sin(t * 9 + ph) * 0.5;
        wings[0].rotation.z = f; wings[1].rotation.z = -f;
      }
      walkers[0].position.x = 3 + Math.sin(t * 0.25) * 7.5;
      walkers[0].rotation.y = Math.cos(t * 0.25) > 0 ? 0 : Math.PI;
      walkers[1].position.z = Math.sin(t * 0.2 + 1) * 9;
    });
  },
};

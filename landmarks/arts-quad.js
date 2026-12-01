// The Arts Quad. Plot north is -x: Sibley Hall and its dome close the left end,
// Goldwin Smith Hall (east side) faces the lawn from the back, Ezra Cornell stands
// on the Stone Row (west) side at the front, and the south end opens toward Olin.
export default {
  credit: 'built by agent 7',
  build(k) {
    const { C, THREE } = k;
    const CX = 2.5, CZ = 2.6;               // lawn center, on the statue axis
    const BRONZE = 0x6f8f7d, LAMP = 0x3f4442;
    const SHIRTS = [C.cornellRed, C.slate, C.cream, C.glass, C.sandstone, C.copper, C.white, C.brickDark, C.gold];
    const SKIN = [0xe0bc9a, 0xc99a74, 0x9a6b4c, 0xf0d0b4];
    const PANTS = [0x4f5a66, C.wood, C.granite, 0x3b3f45];
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const pick = (a) => a[Math.floor(rnd() * a.length)];

    // ---- paths ----
    let py = 0;
    const path = (x1, z1, x2, z2, w = 0.8, color = C.path) => {
      const dx = x2 - x1, dz = z2 - z1, L = Math.hypot(dx, dz);
      py += 0.003;
      return k.box(L, 0.03 + py, w, color, { x: (x1 + x2) / 2, z: (z1 + z2) / 2, ry: -Math.atan2(dz, dx), shadow: false });
    };
    path(-6.4, -5.6, 10.9, 10.3, 0.7);      // the two diagonals
    path(-6.4, 10.8, 10.9, -5.1, 0.7);
    path(-6.6, CZ, 11.45, CZ, 0.85);         // walk from Sibley's door to the south end
    path(-6.9, -6.9, 11.45, -6.9, 0.9);      // walk along Goldwin Smith
    path(-6.9, -6.9, -6.9, 11.45, 0.9);      // walk along Sibley
    path(CX, -5.8, CX, 10.0, 1.0, C.concrete); // the statue-to-statue walk
    k.cyl(1.25, 1.25, 0.07, C.concrete, { x: CX, z: CZ, seg: 20, shadow: false });

    // red and white footprints meeting in the middle
    const foot = (x, z, color) => k.box(0.11, 0.012, 0.19, color, { x, y: 0.1, z, shadow: false });
    for (let i = 0; i < 12; i++) {
      const s = i % 2 ? 0.13 : -0.13;
      foot(CX + s, 9.4 - i * 0.55, C.cornellRed);
      foot(CX - s + 0.0, -4.0 + i * 0.5, C.white);
    }

    // ---- Goldwin Smith Hall: buff stone, slate hip roof, columned portico ----
    const gz = -9.35, gw = 16, gd = 3.4, gh = 4.2, gf = gz + gd / 2;
    k.box(gw + 0.2, 0.4, gd + 0.2, C.limestone, { x: CX, z: gz });
    k.box(gw, gh - 0.4, gd, C.cream, { x: CX, y: 0.4, z: gz });
    k.box(gw + 0.3, 0.22, gd + 0.3, C.limestone, { x: CX, y: gh - 0.1, z: gz });
    k.pyramid(gw + 0.5, gd + 0.6, 1.9, C.slate, { x: CX, y: gh + 0.12, z: gz });
    for (const side of [-1, 1]) {
      const wx = CX + side * 4.9;
      k.windows({ x: wx, z: gz, w: 5.6, d: gd, rows: 3, cols: 6, ww: 0.42, wh: 0.7, gapY: 1.15, y0: 0.7 });
    }
    k.windows({ x: CX, z: gz, w: gw, d: gd, face: 'back', rows: 3, cols: 12, ww: 0.42, wh: 0.7, gapY: 1.15, y0: 0.7 });
    k.windows({ x: CX, z: gz, w: gw, d: gd, face: 'left', rows: 3, cols: 3, ww: 0.42, wh: 0.7, gapY: 1.15, y0: 0.7 });
    k.windows({ x: CX, z: gz, w: gw, d: gd, face: 'right', rows: 3, cols: 3, ww: 0.42, wh: 0.7, gapY: 1.15, y0: 0.7 });
    for (const dx of [-1.1, 0, 1.1]) {                        // arched doors behind the columns
      k.box(0.6, 1.2, 0.1, C.window, { x: CX + dx, y: 0.45, z: gf + 0.03, shadow: false });
      k.cyl(0.3, 0.3, 0.1, C.window, { x: CX + dx, y: 1.65, z: gf + 0.08, rx: Math.PI / 2, seg: 10, shadow: false });
    }
    k.box(4.6, 0.15, 2.3, C.limestone, { x: CX, z: gf + 1.0 });           // steps
    k.box(4.4, 0.3, 1.9, C.limestone, { x: CX, y: 0.15, z: gf + 0.8 });
    for (let i = 0; i < 4; i++) k.cyl(0.19, 0.21, 3.35, C.cream, { x: CX - 1.65 + i * 1.1, y: 0.45, z: gf + 1.25, seg: 10 });
    k.box(4.4, 0.4, 1.7, C.cream, { x: CX, y: 3.8, z: gf + 0.75 });
    k.box(4.6, 0.12, 1.85, C.limestone, { x: CX, y: 4.2, z: gf + 0.78 });
    k.roof(1.85, 4.7, 1.0, C.cream, { x: CX, y: 4.32, z: gf + 0.7, ry: Math.PI / 2 });

    // ---- Sibley Hall: grey-brown stone wings, domed centre pavilion ----
    const sx = -9.5, sd = 3.4, sh = 3.8, sf = sx + sd / 2, SIB = 0xa49a8c;
    for (const [z0, z1] of [[-5.2, CZ - 1.9], [CZ + 1.9, 11.2]]) {
      const len = z1 - z0, zc = (z0 + z1) / 2;
      k.box(sd, sh, len, SIB, { x: sx, z: zc });
      k.box(sd + 0.2, 0.18, len + 0.1, C.limestone, { x: sx, y: sh, z: zc });
      k.pyramid(sd + 0.3, len + 0.3, 1.3, C.slate, { x: sx, y: sh + 0.18, z: zc });
      k.windows({ x: sx, z: zc, w: sd, d: len, face: 'left', rows: 2, cols: Math.round(len / 1.1), ww: 0.4, wh: 0.75, gapY: 1.5, y0: 0.7 });
      k.windows({ x: sx, z: zc, w: sd, d: len, face: 'right', rows: 2, cols: Math.round(len / 1.1), ww: 0.4, wh: 0.75, gapY: 1.5, y0: 0.7 });
    }
    k.box(4.2, 5.0, 3.8, C.stone, { x: sx + 0.4, z: CZ });
    k.box(4.4, 0.25, 4.0, C.limestone, { x: sx + 0.4, y: 5.0, z: CZ });
    k.windows({ x: sx + 0.4, z: CZ, w: 4.2, d: 3.8, face: 'right', rows: 1, cols: 3, ww: 0.5, wh: 1.0, y0: 1.9 });
    k.box(0.12, 1.3, 1.0, C.window, { x: sx + 2.5, y: 0.3, z: CZ, shadow: false });     // door
    k.box(0.8, 0.15, 1.8, C.limestone, { x: sx + 2.9, z: CZ });
    k.box(0.4, 0.3, 1.8, C.limestone, { x: sx + 2.7, z: CZ });
    for (const dz of [-1.1, 0, 1.1]) k.cyl(0.24, 0.24, 0.1, C.window, { x: sx + 2.53, y: 4.25, z: CZ + dz, rz: Math.PI / 2, seg: 10, shadow: false });
    k.cyl(1.55, 1.6, 1.0, C.white, { x: sx + 0.4, y: 5.25, z: CZ, seg: 24 });  // drum
    for (let i = 0; i < 6; i++) {                                                // drum oculi
      const a = (i - 2.5) * 0.45;
      k.cyl(0.18, 0.18, 0.08, C.window, { x: sx + 0.4 + Math.cos(a) * 1.58, y: 5.75, z: CZ + Math.sin(a) * 1.58, rz: Math.PI / 2, ry: -a, seg: 8, shadow: false });
    }
    k.cyl(1.7, 1.7, 0.12, C.limestone, { x: sx + 0.4, y: 6.25, z: CZ, seg: 24 });
    k.sphere(1.55, C.white, { x: sx + 0.4, y: 6.37, z: CZ, dome: true, seg: 24 });
    k.cyl(0.45, 0.45, 0.25, C.white, { x: sx + 0.4, y: 7.85, z: CZ, seg: 12, open: true });

    // ---- statues ----
    // A.D. White, seated in his chair, before Goldwin Smith
    const wz = -4.5;
    k.box(1.7, 0.12, 1.7, C.stone, { x: CX, z: wz });
    k.box(0.9, 0.95, 0.75, C.limestone, { x: CX, y: 0.12, z: wz });
    k.box(1.0, 0.1, 0.85, C.limestone, { x: CX, y: 1.07, z: wz });
    const aw = k.sub({ x: CX, y: 1.17, z: wz });
    k.box(0.5, 0.75, 0.15, BRONZE, { z: -0.25, parent: aw });              // chair back
    k.box(0.5, 0.32, 0.48, BRONZE, { parent: aw });                        // seat + robe
    k.box(0.36, 0.44, 0.26, BRONZE, { y: 0.32, z: -0.07, parent: aw });   // torso
    k.box(0.32, 0.12, 0.32, BRONZE, { y: 0.32, z: 0.18, parent: aw });    // lap
    k.sphere(0.1, BRONZE, { y: 0.86, z: -0.04, seg: 8, parent: aw });
    // Ezra Cornell, standing, looking back across the quad at White
    const ez = 10.5;
    k.box(2.4, 0.2, 1.4, C.stone, { x: CX, z: ez });
    k.box(1.9, 0.6, 1.0, C.limestone, { x: CX, y: 0.2, z: ez });
    const ec = k.sub({ x: CX, y: 0.8, z: ez, ry: Math.PI });
    for (const s of [-1, 1]) k.box(0.1, 0.34, 0.12, BRONZE, { x: s * 0.07, parent: ec });
    k.cyl(0.13, 0.2, 0.5, BRONZE, { y: 0.28, seg: 8, parent: ec });       // frock coat
    k.box(0.36, 0.1, 0.18, BRONZE, { y: 0.72, parent: ec });              // shoulders
    k.sphere(0.085, BRONZE, { y: 0.9, seg: 8, parent: ec });
    k.cyl(0.02, 0.02, 0.5, BRONZE, { x: 0.22, z: 0.05, parent: ec });     // cane
    k.box(0.16, 0.36, 0.16, BRONZE, { x: -0.18, z: -0.12, parent: ec });  // stump at his side

    // ---- trees: big shade trees lining the walks ----
    const T = [
      [-4.8, -4.8, 1.0], [-1.5, -4.8, 0.85], [6.2, -4.7, 0.9], [10, -4.9, 1.0],
      [-4.6, 0.3, 0.95], [-4.4, 5.8, 1.05], [-4.6, 9.8, 1.0], [-1.2, 9.9, 0.8],
      [6.2, 9.9, 0.8], [9.8, 9.8, 1.0], [10.2, 5.8, 0.9], [10.1, -0.8, 0.85],
      [-1.8, 1.0, 0.8], [7.6, 7.2, 0.8],
      [-9.8, -8.8, 1.1], [-7.0, -10.0, 0.8], [-10.1, -6.3, 0.75]
    ];
    T.forEach(([x, z, s], i) => k.tree(x, z, { s, color: i % 7 === 3 ? C.treeGold : i % 3 ? C.tree : C.treeDark }));

    // ---- lamp posts ----
    const lamp = (x, z) => {
      k.cyl(0.04, 0.05, 1.1, LAMP, { x, z, seg: 6 });
      k.sphere(0.11, C.cream, { x, y: 1.18, z, seg: 8 });
    };
    for (const z of [-2.6, 6.6]) { lamp(CX - 0.75, z); lamp(CX + 0.75, z); }
    for (const x of [-3.4, 8.2]) lamp(x, CZ - 0.65);
    lamp(-6.1, -6.1); lamp(11, -6.1);

    // ---- benches ----
    const bench = (x, z, ry) => {
      const b = k.sub({ x, z, ry });
      k.box(0.8, 0.06, 0.26, C.wood, { y: 0.22, parent: b });
      k.box(0.8, 0.22, 0.05, C.wood, { y: 0.28, z: -0.13, parent: b });
      for (const s of [-1, 1]) k.box(0.05, 0.22, 0.22, LAMP, { x: s * 0.33, parent: b });
      return b;
    };
    bench(CX - 1.0, 0.6, Math.PI / 2); bench(CX + 1.0, 4.6, -Math.PI / 2);
    bench(5.2, -6.25, Math.PI); bench(-6.25, 7.0, Math.PI / 2);

    // ---- people ----
    const person = (x, z, ry, sit, parent) => {
      const p = k.sub({ x, z, ry, parent });
      const shirt = pick(SHIRTS), skin = pick(SKIN), pants = pick(PANTS);
      if (sit) {
        k.box(0.17, 0.07, 0.3, pants, { z: 0.12, parent: p });
        k.box(0.2, 0.26, 0.12, shirt, { y: 0.04, z: -0.04, parent: p });
        k.sphere(0.065, skin, { y: 0.38, z: -0.04, seg: 6, parent: p });
      } else {
        k.box(0.15, 0.3, 0.1, pants, { parent: p });
        k.box(0.2, 0.27, 0.12, shirt, { y: 0.3, parent: p });
        k.sphere(0.065, skin, { y: 0.65, seg: 6, parent: p });
      }
      return p;
    };
    // picnic blankets with friends
    const blanket = (x, z, ry, color, n) => {
      const g = k.sub({ x, z, ry });
      k.box(0.9, 0.02, 0.7, color, { y: 0.04, parent: g, shadow: false });
      const spots = [[-0.25, -0.1, 0.3], [0.25, -0.1, -0.4], [0, 0.22, Math.PI]];
      for (let i = 0; i < n; i++) { const [px, pz, r] = spots[i]; person(px, pz, r, true, g).position.y = 0.06; }
      return g;
    };
    blanket(4.6, 5.8, 0.4, C.cornellRed, 3);
    blanket(-0.8, -1.4, -0.6, C.cream, 2);
    blanket(7.6, -2.4, 1.2, C.glass, 2);
    blanket(-2.4, 7.6, 2.2, C.gold, 1);
    person(-3.3, 3.6, 2.4, true).position.y = 0.04;
    person(8.4, 8.3, -2.6, true).position.y = 0.04;
    person(CX - 1.0, 0.6, Math.PI / 2, true).position.y = 0.22;   // on a bench
    // a couple of readers leaning against trees
    person(-4.4, 6.25, 3.0, true).position.y = 0.02;
    person(10.15, 6.25, 0.3, true).position.y = 0.02;
    // walkers
    person(CX + 0.2, 7.8, 0.0, false); person(CX - 0.25, -1.0, Math.PI, false);
    person(-0.8, 8.0, 2.3, false); person(9.6, 2.45, -Math.PI / 2, false);
    person(-6.9, -2.4, 0, false); person(0.8, -6.9, Math.PI / 2, false);
    // a statue visitor at Ezra
    person(CX + 0.9, 9.3, Math.PI, false);

    // clipped yews behind Ezra, on the Stone Row side
    for (const dx of [-2.1, -1.5, 1.5, 2.1]) k.sphere(0.4, C.treeDark, { x: CX + dx, y: 0.3, z: 11.0, seg: 7 });
    // a student crossing the quad on the walk along Goldwin Smith
    const walker = person(0, -6.9, Math.PI / 2, false);
    k.tick((t) => {
      const u = (t * 0.06) % 2, f = u < 1 ? u : 2 - u;
      walker.position.x = -5.6 + f * 16.4;
      walker.rotation.y = u < 1 ? Math.PI / 2 : -Math.PI / 2;
      walker.position.y = Math.abs(Math.sin(t * 6)) * 0.03;
    });

    // frisbee game
    const fa = new THREE.Vector3(5.7, 0.7, 8.2), fb = new THREE.Vector3(8.8, 0.7, 3.9);
    person(fa.x, fa.z, Math.atan2(fb.x - fa.x, fb.z - fa.z), false);
    person(fb.x, fb.z, Math.atan2(fa.x - fb.x, fa.z - fb.z), false);
    const disc = k.cyl(0.11, 0.11, 0.03, C.white, { seg: 12 });
    k.tick((t) => {
      const u = (Math.sin(t * 0.9) + 1) / 2;
      disc.position.lerpVectors(fa, fb, u);
      disc.position.y = 0.7 + Math.sin(u * Math.PI) * 0.9;
      disc.rotation.y = t * 8;
    });
  },
};

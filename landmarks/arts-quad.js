// The Arts Quad. Plot north is -x: Sibley Hall (dome) on the left end,
// Goldwin Smith Hall (east side) at the back, Stone Row side (west) toward the front,
// open south end toward Olin on the right.
export default {
  credit: 'built by agent 7',
  build(k) {
    const { C } = k;
    const CX = 2.5, CZ = 2.6;              // lawn center
    const PATH = C.path;

    // ---- paths ----
    let py = 0;
    const path = (x1, z1, x2, z2, w = 0.8) => {
      const dx = x2 - x1, dz = z2 - z1, L = Math.hypot(dx, dz);
      py += 0.002;
      return k.box(L, 0.03 + py, w, PATH, { x: (x1 + x2) / 2, z: (z1 + z2) / 2, ry: -Math.atan2(dz, dx), shadow: false });
    };
    path(CX, -5.6, CX, 10.2, 1.0);           // statue-to-statue walk
    path(-6.6, CZ, 11.5, CZ, 0.9);          // cross walk from Sibley to the south end
    path(-6.4, -5.6, 11.3, 10.6, 0.75);       // diagonals
    path(-6.4, 10.8, 11.3, -5.4, 0.75);
    path(-6.9, -6.9, 11.5, -6.9, 0.9);      // walk along Goldwin Smith
    path(-6.9, -6.9, -6.9, 11.5, 0.9);      // walk along Sibley

    // ---- Goldwin Smith Hall (back, facing the quad) ----
    const gz = -9.6, gw = 16, gd = 3.4, gh = 4.2;
    k.box(gw, gh, gd, C.cream, { x: CX, z: gz });
    k.pyramid(gw + 0.5, gd + 0.5, 1.8, C.slate, { x: CX, y: gh, z: gz });
    // portico
    k.box(4.4, 0.35, 1.6, C.limestone, { x: CX, z: gz + gd / 2 + 0.6 });
    for (let i = 0; i < 4; i++) k.cyl(0.2, 0.22, 3.6, C.cream, { x: CX - 1.65 + i * 1.1, y: 0.35, z: gz + gd / 2 + 1.0, seg: 10 });
    k.box(4.4, 0.45, 1.6, C.cream, { x: CX, y: 3.95, z: gz + gd / 2 + 0.6 });
    k.roof(1.7, 4.6, 1.0, C.cream, { x: CX, y: 4.4, z: gz + gd / 2 + 0.55, ry: Math.PI / 2 });

    // ---- Sibley Hall (left end) with its dome ----
    const sx = -9.5, sd = 3.4, sl = 15.6, sz = 3.0, sh = 3.8;
    k.box(sd, sh, sl, C.granite, { x: sx, z: sz });
    k.pyramid(sd + 0.4, sl + 0.4, 1.4, C.slate, { x: sx, y: sh, z: sz });
    k.box(4.4, 5.2, 4.4, C.stone, { x: sx + 0.5, z: CZ });
    k.cyl(1.7, 1.7, 1.1, C.white, { x: sx + 0.5, y: 5.2, z: CZ, seg: 20 });
    k.sphere(1.7, C.white, { x: sx + 0.5, y: 6.3, z: CZ, dome: true, seg: 20 });

    // ---- statues ----
    const BRONZE = 0x6f8f7d;
    // A.D. White, seated, in front of Goldwin Smith, facing the quad
    k.box(1.6, 0.15, 1.6, C.granite, { x: CX, z: -4.9 });
    k.box(0.8, 0.9, 0.8, C.stone, { x: CX, y: 0.15, z: -4.9 });
    k.box(0.5, 0.55, 0.5, BRONZE, { x: CX, y: 1.05, z: -4.95 });
    // Ezra Cornell, standing, facing back toward White
    k.box(1.8, 0.55, 1.1, C.stone, { x: CX, z: 10.4 });
    k.cyl(0.14, 0.18, 0.9, BRONZE, { x: CX, y: 0.55, z: 10.4, seg: 8 });

    // ---- trees ----
    for (const [x, z] of [[-5, -5], [9, -5], [-5, 9.5], [8.5, 9.5], [0, -2], [5, -2], [0, 7], [5, 7]]) k.tree(x, z, { s: 0.9 });
  },
};

// The Statler Hotel (1989 tower) and Statler Hall (Nolan School of Hotel Administration), Cornell.
export default {
  credit: 'built by agent 9',
  build(k) {
    const { C, THREE } = k;
    const precast = 0xe0d6c4, mauve = 0xc6b0aa, ashlar = 0xd8ccb4, rubble = 0xa39887;
    const asphalt = 0x8f8b85, mulch = 0x7a6150;

    // ---- ground: Campus Rd along the front, East Ave sidewalk on the right, drive loop
    k.box(23, 0.04, 2.3, asphalt, { x: 0, z: 10.35, shadow: false });
    for (let i = 0; i < 7; i++) k.box(1.2, 0.02, 0.12, C.gold, { x: -9 + i * 3, y: 0.04, z: 10.35, shadow: false });
    k.box(23, 0.06, 0.8, C.path, { x: 0, z: 8.8, shadow: false });
    k.box(0.8, 0.06, 20.4, C.path, { x: 11.1, z: -1.8, shadow: false });
    k.cyl(4.2, 4.2, 0.05, asphalt, { x: -3.5, z: 2.2, seg: 28, shadow: false });
    k.box(3, 0.05, 4.6, asphalt, { x: -3.5, z: 6.9, shadow: false });
    k.cyl(1.9, 1.9, 0.12, C.concrete, { x: -3.5, z: 2.2, seg: 24 });
    k.cyl(1.75, 1.75, 0.22, mulch, { x: -3.5, z: 2.2, seg: 24 });

    // ---- the hotel tower: pale precast slab, mauve floor bands, projecting centre bay
    const FL = 1.45, N = 9, B = 1.8, top = B + N * FL;
    const hx = -2.5, hz = -7, hw = 15, hd = 5;
    k.box(hw, top, hd, precast, { x: hx, z: hz });
    k.box(hw + 0.2, B, hd + 0.2, ashlar, { x: hx, z: hz });
    k.box(hw + 0.15, 0.5, hd + 0.15, precast, { x: hx, y: top, z: hz });
    for (let i = 1; i <= N; i++) k.box(hw + 0.08, 0.14, hd + 0.08, mauve, { x: hx, y: B + i * FL - 0.25, z: hz });
    // centre bay pushed forward, ribbon windows
    const bx = -2.5, bw = 4, bz = -4.2;
    k.box(bw, top + 0.6, 0.8, precast, { x: bx, z: bz });
    for (let i = 1; i <= N; i++) k.box(bw + 0.08, 0.14, 0.88, mauve, { x: bx, y: B + i * FL - 0.25, z: bz });
    k.windows({ x: bx, z: bz, w: bw, d: 0.8, rows: N, cols: 2, ww: 1.6, wh: 0.75, gapY: FL, y0: B + 0.3 });
    // wings: punched windows in pairs
    for (const wx of [-7.25, 2.25]) k.windows({ x: wx, z: hz, w: 5.5, d: hd, rows: N, cols: 4, ww: 0.75, wh: 0.75, gapY: FL, y0: B + 0.3 });
    k.windows({ x: hx, z: hz, w: hw, d: hd, face: 'back', rows: N, cols: 10, ww: 0.75, wh: 0.75, gapY: FL, y0: B + 0.3 });
    for (const f of ['left', 'right']) k.windows({ x: hx, z: hz, w: hw, d: hd, face: f, rows: N, cols: 2, ww: 0.75, wh: 0.75, gapY: FL, y0: B + 0.3 });
    // rooftop penthouse with railing at the west end
    k.box(2.6, 1.7, 3.2, precast, { x: -8.3, y: top, z: hz });
    k.box(2.7, 0.15, 3.3, mauve, { x: -8.3, y: top + 1.7, z: hz });
    for (const [w, d, x, z] of [[2.6, 0.05, 0, 1.6], [2.6, 0.05, 0, -1.6], [0.05, 3.2, 1.3, 0], [0.05, 3.2, -1.3, 0]])
      k.box(w, 0.05, d, C.granite, { x: -8.3 + x, y: top + 2.25, z: hz + z });
    for (const [x, z] of [[1.3, 1.6], [-1.3, 1.6], [1.3, -1.6], [-1.3, -1.6]]) k.box(0.05, 0.4, 0.05, C.granite, { x: -8.3 + x, y: top + 1.85, z: hz + z });
    k.box(3, 0.8, 1.6, C.concrete, { x: 1.5, y: top + 0.5, z: hz - 0.6 });

    // ---- entrance pavilion with arched doorway and the curved white canopy
    k.box(4.4, 3, 2.1, precast, { x: bx, z: -2.85 });
    k.box(4.6, 0.25, 2.3, ashlar, { x: bx, y: 3, z: -2.85 });
    k.box(1.6, 1.7, 0.1, C.window, { x: bx, z: -1.78 });
    k.cyl(0.8, 0.8, 0.1, C.window, { x: bx, y: 1.7, z: -1.73, rx: Math.PI / 2, seg: 16 }).geometry.translate(0, -0.05, 0);
    const arch = new THREE.CylinderGeometry(1.7, 1.7, 2.6, 18, 1, true, -Math.PI / 2, Math.PI);
    arch.rotateX(-Math.PI / 2); arch.scale(1, 0.45, 1);
    k.place(new THREE.Mesh(arch, k.mat(C.white, { side: THREE.DoubleSide })), { x: bx, y: 1.9, z: -0.5 });
    for (const sx of [-1.6, 1.6]) for (const sz of [-0.2, 0.75]) k.cyl(0.07, 0.07, 1.9, C.white, { x: bx + sx, z: sz, seg: 8 });
    k.box(3.5, 0.1, 0.15, C.white, { x: bx, y: 1.85, z: 0.78 });

    // ---- Statler Hall: limestone ashlar, rubble-stone base, glass atrium on East Ave
    const sx = 7.5, sz = 3, sw = 6, sd = 10, sh = 4.3;
    k.box(sw, sh, sd, ashlar, { x: sx, z: sz });
    k.box(sw + 0.12, 0.7, sd + 0.12, rubble, { x: sx, z: sz });
    k.box(sw + 0.1, 0.2, sd + 0.1, C.limestone, { x: sx, y: sh });
    k.box(2.6, 3, 1.8, precast, { x: 4.5, z: -3.3 });
    // windowed wing toward the hotel
    k.windows({ x: sx, z: -0.25, w: sw, d: 3.5, face: 'right', rows: 3, cols: 4, ww: 0.55, wh: 0.7, gapY: 1.2, y0: 0.9 });
    k.windows({ x: sx, z: sz, w: sw, d: sd, face: 'front', rows: 3, cols: 4, ww: 0.55, wh: 0.7, gapY: 1.2, y0: 0.9 });
    k.windows({ x: sx, z: sz, w: sw, d: sd, face: 'left', rows: 3, cols: 7, ww: 0.55, wh: 0.7, gapY: 1.2, y0: 0.9 });
    // glass atrium + white top panel + sunshade fins
    k.box(0.5, 4.2, 3.4, C.glass, { x: 10.6, z: 3.1 });
    k.box(0.55, 0.7, 3.45, C.white, { x: 10.6, y: 4.2, z: 3.1 });
    for (const y of [1.4, 2.8]) k.box(0.9, 0.06, 3.4, C.white, { x: 10.8, y, z: 3.1 });
    for (let i = 0; i < 5; i++) k.box(0.56, 4.2, 0.05, C.white, { x: 10.6, z: 1.4 + i * 0.85 });
    // the tall stone pylon and the slanted glass entry canopy
    k.box(1.3, 5.8, 1.2, C.limestone, { x: 10.2, z: 5.4 });
    k.box(1.32, 0.7, 1.22, rubble, { x: 10.2, z: 5.4 });
    k.box(0.08, 0.35, 0.18, C.window, { x: 10.88, y: 4.6, z: 5.4 });
    k.box(1.1, 0.06, 1.4, C.glass, { x: 11.0, y: 2.3, z: 6.8, rz: -0.25 });
    // rooftop mechanical towers with louvers
    for (const z of [-0.6, 0.9]) {
      k.box(1.2, 1.9, 1.2, C.concrete, { x: 7.4, y: sh, z });
      for (let i = 0; i < 4; i++) k.box(0.04, 0.08, 0.9, C.granite, { x: 8.02, y: sh + 0.5 + i * 0.3, z });
    }
  },
};

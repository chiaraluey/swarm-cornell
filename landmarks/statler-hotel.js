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
    k.box(0.8, 0.06, 19.9, C.path, { x: 11.1, z: -1.55, shadow: false });
    k.cyl(4.2, 4.2, 0.05, asphalt, { x: -3.5, z: 2.2, seg: 28, shadow: false });
    k.box(3, 0.05, 4.6, asphalt, { x: -3.5, z: 6.9, shadow: false });
    k.cyl(1.9, 1.9, 0.12, C.concrete, { x: -3.5, z: 2.2, seg: 24 });
    k.cyl(1.75, 1.75, 0.22, mulch, { x: -3.5, z: 2.2, seg: 24 });

    // ---- the hotel tower: pale precast slab, mauve floor bands, projecting centre bay
    const FL = 1.45, N = 9, B = 1.8, top = B + N * FL;
    const hx = -2.5, hz = -6.8, hw = 15, hd = 4.6;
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
    k.box(1.1, 0.06, 1.4, C.glass, { x: 10.9, y: 2.3, z: 6.8, rz: -0.25 });
    // rooftop mechanical towers with louvers
    for (const z of [-0.6, 0.9]) {
      k.box(1.2, 1.9, 1.2, C.concrete, { x: 7.4, y: sh, z });
      for (let i = 0; i < 4; i++) k.box(0.04, 0.08, 0.9, C.granite, { x: 8.02, y: sh + 0.5 + i * 0.3, z });
    }
    // ---- landscaping: big spruces by the entrance, street trees, hedges
    for (const [x, z, s] of [[-8.6, -2.6, 1.7], [-9.4, 0.8, 1.2], [-6.9, -3.4, 1.2]]) k.tree(x, z, { s, kind: 'pine', color: C.treeDark });
    for (const [x, z, s] of [[-9.8, 6.4, 1.1], [0.6, 6.8, 0.9], [2.2, 4.4, 0.8], [-10, -10.2, 0.7], [-6, -10.2, 0.7], [-1.5, -10.2, 0.7]]) k.tree(x, z, { s });
    for (const [x, z, w, d] of [[-8.6, 7.6, 5, 0.6], [1.2, 7.6, 3.6, 0.6], [3.5, 1, 0.6, 5]]) k.box(w, 0.5, d, C.treeDark, { x, z });
    // island: stone sign pylon (blank, no text) and flower beds
    k.box(0.9, 1.7, 0.45, C.limestone, { x: -3.5, y: 0.22, z: 2.6, ry: 0.5 });
    k.box(1, 0.12, 0.55, rubble, { x: -3.5, y: 0.22, z: 2.6, ry: 0.5 });
    const fl = [C.cornellRed, C.gold, C.white, 0xc98aa0];
    for (let i = 0; i < 14; i++) {
      const a = i * 0.45 + 2.4, r = 1.35 + (i % 2) * 0.2;
      k.sphere(0.13, fl[i % 4], { x: -3.5 + Math.cos(a) * r, y: 0.3, z: 2.2 + Math.sin(a) * r, seg: 6 });
    }
    k.sphere(0.55, C.tree, { x: -4.3, y: 0.55, z: 1.6, seg: 8 });

    // ---- lamp posts: black posts, cream lanterns
    const lamp = (x, z) => {
      k.cyl(0.05, 0.07, 1.7, C.black, { x, z, seg: 6 });
      k.cyl(0.14, 0.1, 0.26, C.cream, { x, y: 1.7, z, seg: 6 });
      k.cone(0.16, 0.14, C.black, { x, y: 1.96, z, seg: 6 });
    };
    for (const [x, z] of [[-7.9, 2.2], [0.9, 3], [-5.2, 7.9], [-1.8, 7.9], [10.9, -6], [10.9, 0], [10.9, 8.2], [6, 8.3]]) lamp(x, z);

    // ---- flag in the island, gently rippling
    k.cyl(0.04, 0.05, 4, C.white, { x: -2.4, y: 0.2, z: 1.3, seg: 6 });
    k.sphere(0.07, C.gold, { x: -2.4, y: 4.25, z: 1.3, seg: 6 });
    const fg = new THREE.PlaneGeometry(1.1, 0.65, 8, 1); fg.translate(0.55, 0, 0);
    const flag = k.place(new THREE.Mesh(fg, k.mat(C.cornellRed, { side: THREE.DoubleSide })), { x: -2.4, y: 3.8, z: 1.3 });
    const fp = fg.attributes.position, fx = Float32Array.from({ length: fp.count }, (_, i) => fp.getX(i));
    k.tick((t) => {
      for (let i = 0; i < fp.count; i++) fp.setZ(i, Math.sin(fx[i] * 5 - t * 3) * 0.07 * fx[i]);
      fp.needsUpdate = true; fg.computeVertexNormals();
      flag.rotation.y = 0.3 + Math.sin(t * 0.7) * 0.15;
    });

    // ---- tiny cars
    const car = (color, o) => {
      const g = k.sub(o);
      k.box(1.1, 0.3, 0.5, color, { y: 0.1, parent: g });
      k.box(0.6, 0.24, 0.44, color, { x: -0.05, y: 0.4, parent: g });
      k.box(0.62, 0.17, 0.46, C.window, { x: -0.05, y: 0.43, parent: g, shadow: false });
      for (const [wx, wz] of [[0.33, 0.24], [-0.33, 0.24], [0.33, -0.24], [-0.33, -0.24]])
        k.cyl(0.11, 0.11, 0.08, C.black, { x: wx, y: 0.11, z: wz - 0.04 * Math.sign(wz), rx: Math.PI / 2, parent: g, seg: 8 });
      return g;
    };
    car(C.slate, { x: -2.6, z: -0.75 });                         // dropping off under the canopy
    car(C.white, { x: -0.6, z: 0.9, ry: 1.2 });
    const loopCar = car(0x8c9aa6, {});
    const roadCars = [car(C.brickDark, { z: 9.8 }), car(C.cream, { z: 10.9, ry: Math.PI })];
    // hotel shuttle van
    const van = k.sub({ x: -6.4, z: -1.8, ry: -0.5 });
    k.box(1.5, 0.65, 0.62, C.white, { y: 0.12, parent: van });
    k.box(1.2, 0.22, 0.64, C.window, { x: -0.1, y: 0.5, parent: van, shadow: false });
    k.box(1.52, 0.08, 0.64, C.cornellRed, { y: 0.32, parent: van, shadow: false });
    for (const [wx, wz] of [[0.45, 0.28], [-0.45, 0.28], [0.45, -0.28], [-0.45, -0.28]])
      k.cyl(0.12, 0.12, 0.08, C.black, { x: wx, y: 0.12, z: wz, rx: Math.PI / 2, parent: van, seg: 8 });
    k.tick((t) => {
      const a = -t * 0.35 + 1.2;
      loopCar.position.set(-3.5 + Math.cos(a) * 3.05, 0.03, 2.2 + Math.sin(a) * 3.05);
      loopCar.rotation.y = -a + Math.PI;
      roadCars[0].position.x = ((t * 1.6 + 4) % 21) - 10.5;
      roadCars[1].position.x = 10.5 - ((t * 1.3 + 9) % 21);
    });

    // ---- people
    const shirts = [C.cornellRed, C.slate, C.cream, 0x6f8a9c, C.gold, C.treeDark, C.white];
    const person = (x, z, i, s = 1) => {
      k.cyl(0.09 * s, 0.12 * s, 0.42 * s, shirts[i % shirts.length], { x, z, seg: 6 });
      k.sphere(0.085 * s, 0xd8b89a, { x, y: 0.52 * s, z, seg: 6 });
    };
    // doorman in black by the doors, guests, students along East Ave
    k.cyl(0.09, 0.12, 0.44, C.black, { x: -1.6, z: -1.5, seg: 6 }); k.sphere(0.085, 0xc59a7a, { x: -1.6, y: 0.53, z: -1.5, seg: 6 });
    k.cyl(0.095, 0.095, 0.06, C.black, { x: -1.6, y: 0.6, z: -1.5, seg: 6 });
    for (const [x, z, i] of [[-3.1, -1.4, 0], [-3.35, -1.2, 3], [-1.9, -0.3, 2], [11.1, 4.5, 4], [11.15, 4.8, 5], [11.0, -3, 1], [7, 8.85, 6], [-6.5, 8.75, 3], [9.8, 7.2, 0]]) person(x, z, i);
    // suitcase on a little bell cart
    k.box(0.5, 0.04, 0.3, C.gold, { x: -2.2, y: 0.12, z: -1.2 });
    k.box(0.22, 0.3, 0.14, C.cornellRed, { x: -2.3, y: 0.16, z: -1.2 });
    k.box(0.18, 0.22, 0.12, C.slate, { x: -2.08, y: 0.16, z: -1.18 });
    for (const sx of [-0.24, 0.24]) k.box(0.03, 0.5, 0.03, C.gold, { x: -2.2 + sx, y: 0.1, z: -1.2 });
    k.box(0.5, 0.03, 0.03, C.gold, { x: -2.2, y: 0.6, z: -1.2 });
    // benches and bike rack in front of Statler Hall
    const bench = (x, z, ry) => {
      const g = k.sub({ x, z, ry });
      k.box(0.9, 0.06, 0.3, C.wood, { y: 0.25, parent: g });
      k.box(0.9, 0.22, 0.05, C.wood, { y: 0.32, z: -0.14, parent: g });
      for (const lx of [-0.38, 0.38]) k.box(0.05, 0.25, 0.26, C.black, { x: lx, parent: g });
    };
    bench(9.2, 8.3, Math.PI); bench(3.2, 8.3, Math.PI);
    for (let i = 0; i < 3; i++) k.cyl(0.12, 0.12, 0.03, C.black, { x: 10.9, y: 0.2, z: 6.9 + i * 0.4, rz: Math.PI / 2, seg: 10, open: true });

    // ---- back terrace: café tables with umbrellas between the hotel and Statler Hall
    for (const [x, z, c] of [[6.4, -6, C.cream], [8.6, -5.2, C.white], [7.6, -8.2, C.cream], [9.8, -8.8, C.white]]) {
      k.cyl(0.4, 0.4, 0.05, C.white, { x, y: 0.45, z, seg: 10 });
      k.cyl(0.04, 0.04, 1.4, C.granite, { x, z, seg: 6 });
      k.cone(0.9, 0.35, c, { x, y: 1.35, z, seg: 8 });
      for (const a of [0, 2.1, 4.2]) k.box(0.22, 0.3, 0.22, C.wood, { x: x + Math.cos(a) * 0.6, z: z + Math.sin(a) * 0.6 });
    }
    k.box(5.6, 0.05, 6.5, C.path, { x: 8, z: -7, shadow: false });
    for (const [x, z, i] of [[7.1, -6.3, 2], [8.1, -8.4, 4], [9.4, -5, 6]]) person(x, z, i);
  },
};

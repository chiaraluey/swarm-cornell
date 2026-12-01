// Cornell Dairy Bar in Stocking Hall, on Tower Road.
// Left: the 2013 addition (tan brick, glass Dairy Bar storefront, glass stair tower).
// Right: the 1923 Stocking Hall (buff brick, limestone base, slate hip roof with dormers).
export default {
  credit: 'built by agent 12',
  build(k) {
    const { C, THREE } = k;
    const scoopColorsIn = [C.white, 0xe8b4b0, 0x8a5a44, 0xf0dca0];
    const TAN = 0xc8ab86, BUFF = 0xcdb592, METAL = 0xb9bcbc, SKIN = 0xe2bf9f;

    // ---- ground: plaza, Tower Road, sidewalk ----
    k.box(16.6, 0.06, 8, C.path, { x: 3.2, z: 0.8, shadow: false });            // plaza
    k.box(23, 0.04, 2.6, C.granite, { x: 0, z: 9.4, shadow: false });            // Tower Road
    for (let i = 0; i < 6; i++) k.box(1.4, 0.05, 0.14, C.cream, { x: -9.5 + i * 3.8, z: 9.4, shadow: false });
    k.box(23, 0.1, 1.2, C.concrete, { x: 0, z: 7.5, shadow: false });            // sidewalk
    k.box(23, 0.1, 0.7, C.concrete, { x: 0, z: 11.05, shadow: false });

    // ---- 2013 addition ----
    const ax = -3.2, aw = 12, az = -6.6, ad = 7.2;            // footprint x -9.2..2.8, z -10.2..-3
    const GLASS = k.mat(C.glass, { transparent: true, opacity: 0.5, roughness: 0.3 });
    k.box(aw, 5.4, 4.8, TAN, { x: ax, z: -7.8 });                             // ground floor, set back
    k.box(aw, 3.6, ad, TAN, { x: ax, y: 5.4, z: az });                        // upper floors
    k.box(aw + 0.2, 0.25, ad + 0.2, C.white, { x: ax, y: 9, z: az });        // parapet cap
    k.box(7, 1.8, 4, METAL, { x: ax + 1.5, y: 9.25, z: az - 0.8 });            // metal penthouse
    for (let i = 0; i < 6; i++) k.box(0.06, 1.6, 4.05, 0xa9adae, { x: ax - 1.6 + i * 1.25, y: 9.3, z: az - 0.8, shadow: false });
    // punched windows above the glass
    k.windows({ x: ax, z: az, w: aw, d: ad, rows: 1, cols: 7, ww: 0.95, wh: 1.7, y0: 6.3, color: 0x52606b });
    k.windows({ x: ax, z: az, w: aw, d: ad, face: 'back', rows: 3, cols: 7, ww: 0.95, wh: 1.5, y0: 0.9, gapY: 2.8, color: 0x52606b });
    k.windows({ x: ax, z: az, w: aw, d: ad, face: 'left', rows: 1, cols: 3, ww: 0.95, wh: 1.7, y0: 6.3, color: 0x52606b });
    // Dairy Bar storefront: double-height glass wall with white frame
    const gz = -2.75;
    k.box(aw - 0.4, 5.4, 0.5, GLASS, { x: ax, z: gz, shadow: false });
    k.box(aw - 0.2, 0.45, 0.7, C.white, { x: ax, y: 5.4, z: gz });           // frame band
    k.box(aw - 0.2, 0.12, 0.6, C.white, { x: ax, y: 2.7, z: gz, shadow: false });
    for (let i = 0; i <= 8; i++) k.box(0.1, 5.4, 0.6, C.white, { x: ax - 5.8 + i * 1.45, z: gz, shadow: false });
    // glass on the left end, ground floor
    k.box(0.5, 5.4, ad - 0.6, GLASS, { x: ax - aw / 2 - 0.05, z: az, shadow: false });
    k.box(0.3, 5.4, 2.4, GLASS, { x: ax + aw / 2 - 0.15, z: -4.2, shadow: false });
    // inside the Dairy Bar: counter, dipping cases, staff, a line of customers
    k.box(aw - 0.4, 0.08, 2.4, 0xe9e2d4, { x: ax, z: -4.2, shadow: false });
    k.box(aw - 0.4, 5.3, 0.06, C.cream, { x: ax, z: -5.45, shadow: false });
    for (let i = 0; i < 4; i++) k.box(1.3, 0.8, 0.05, C.slate, { x: ax - 1.5 + i * 1.6, y: 2.6, z: -5.4, shadow: false });
    k.box(7, 1.0, 0.6, C.white, { x: ax + 1.2, z: -4.5 });
    k.box(5, 0.35, 0.55, C.glass, { x: ax + 1.0, y: 1.0, z: -4.5, shadow: false });
    for (let i = 0; i < 6; i++) k.box(0.6, 0.06, 0.4, scoopColorsIn[i % 4], { x: ax - 1.1 + i * 0.85, y: 1.0, z: -4.5, shadow: false });
    for (let i = 0; i < 5; i++) k.cyl(0.2, 0.2, 0.08, C.cream, { x: ax - 3 + i * 2, y: 4.6, z: -4.0, seg: 8, shadow: false });
    // glass stair tower on the left corner
    const st = k.box(1.8, 10.4, 2.2, C.glass, { x: -8.4, z: -2.3 });
    for (let i = 1; i < 9; i++) k.box(1.86, 0.08, 2.26, C.white, { x: -8.4, y: i * 1.2, z: -2.3, shadow: false });
    k.box(1.9, 0.2, 2.3, C.white, { x: -8.4, y: 10.4, z: -2.3 });
    void st;

    // ---- 1923 Stocking Hall ----
    const ox = 7.1, ow = 7.6, oz = -7.4, od = 6;              // x 3.3..10.9, z -10.4..-4.4
    k.box(ow, 1.3, od, C.limestone, { x: ox, z: oz });       // limestone base
    k.box(ow, 6, od, BUFF, { x: ox, y: 1.3, z: oz });
    k.box(ow + 0.4, 0.35, od + 0.4, C.limestone, { x: ox, y: 7.3, z: oz });  // cornice
    k.pyramid(ow + 0.3, od + 0.3, 3.4, C.slate, { x: ox, y: 7.65, z: oz });
    k.box(ow - 3.5, 1.2, 0.8, C.slate, { x: ox, y: 9.6, z: oz, shadow: false }); // hip ridge
    for (const face of ['front', 'back']) {
      k.windows({ x: ox, z: oz, w: ow, d: od, face, rows: 3, cols: 5, ww: 0.75, wh: 1.4, y0: 1.8, gapY: 1.9 });
      k.windows({ x: ox, z: oz, w: ow, d: od, face, rows: 1, cols: 5, ww: 0.65, wh: 0.5, y0: 0.4 });
    }
    k.windows({ x: ox, z: oz, w: ow, d: od, face: 'right', rows: 3, cols: 3, ww: 0.75, wh: 1.4, y0: 1.8, gapY: 1.9 });
    // dormers
    for (const dx of [-2.2, 0, 2.2]) {
      for (const s of [1, -1]) {
        const dz = oz + s * 2.15;
        k.box(0.9, 0.9, 0.9, C.white, { x: ox + dx, y: 8.1, z: dz });
        k.roof(1.0, 1.1, 0.5, C.slate, { x: ox + dx, y: 9.0, z: dz });
        k.box(0.5, 0.55, 0.05, C.window, { x: ox + dx, y: 8.25, z: dz + s * 0.46, shadow: false });
      }
    }
    // entry stairs with rails
    for (let i = 0; i < 4; i++) k.box(5, 0.3 * (4 - i), 0.45, C.concrete, { x: ox, z: -4.2 + i * 0.45 - 0.2 });
    for (const sx of [-2.4, 2.4]) k.box(0.06, 0.06, 1.9, C.black, { x: ox + sx, y: 1.0, z: -3.4, rx: -0.5, shadow: false });

    // glass canopy linking the two buildings
    k.box(3.2, 0.1, 2.4, C.glass, { x: 3.2, y: 3.4, z: -3.2 });
    for (const px of [2.0, 4.4]) k.box(0.08, 3.4, 0.08, C.white, { x: px, z: -2.1, shadow: false });

    // milk-bottle sculpture (white outline) by the entrance
    const bottle = new THREE.CatmullRomCurve3([
      [-0.55, 0], [-0.6, 1.4], [-0.5, 2.0], [-0.22, 2.4], [-0.22, 2.95], [0.22, 2.95], [0.22, 2.4], [0.5, 2.0], [0.6, 1.4], [0.55, 0],
    ].map(([x, y]) => new THREE.Vector3(x, y, 0)));
    const bm = new THREE.Mesh(new THREE.TubeGeometry(bottle, 40, 0.07, 6), k.mat(C.white));
    k.place(bm, { x: 2.0, y: 0.06, z: -1.2, ry: 0.4 });

    // ---- terrace with outdoor tables ----
    const tw = [-9.0, 2.2], tz = 1.4;
    k.box(tw[1] - tw[0], 0.75, 0.4, TAN, { x: (tw[0] + tw[1]) / 2, z: tz });
    k.box(tw[1] - tw[0] + 0.1, 0.08, 0.5, C.limestone, { x: (tw[0] + tw[1]) / 2, y: 0.75, z: tz, shadow: false });
    k.box(0.4, 0.75, 3.9, TAN, { x: tw[0], z: -0.55 });
    k.box(tw[1] - tw[0] - 0.4, 0.1, 3.9, 0xd8cfc0, { x: (tw[0] + tw[1]) / 2 + 0.2, z: -0.55, shadow: false });
    const tables = [[-7.3, -1.2], [-5.0, -0.2], [-2.7, -1.2], [-0.4, -0.2], [-7.3, 0.6], [-2.7, 0.6]];
    tables.forEach(([x, z], i) => {
      k.cyl(0.05, 0.05, 0.7, C.granite, { x, z, seg: 6, shadow: false });
      k.cyl(0.42, 0.42, 0.06, C.white, { x, y: 0.7, z, seg: 14 });
      for (let c = 0; c < 4; c++) {
        const a = c * Math.PI / 2 + i * 0.3;
        const cx = x + Math.cos(a) * 0.7, cz = z + Math.sin(a) * 0.7;
        k.box(0.36, 0.42, 0.36, METAL, { x: cx, z: cz, ry: -a });
        k.box(0.06, 0.4, 0.36, METAL, { x: cx + Math.cos(a) * 0.17, y: 0.42, z: cz + Math.sin(a) * 0.17, ry: -a, shadow: false });
      }
    });

    // ---- people, some with cones ----
    const scoopColors = [C.white, 0xe8b4b0, 0x8a5a44, 0xf0dca0];
    const person = (x, z, shirt, o = {}) => {
      const g = k.sub({ x, z, ry: o.ry || 0 });
      const sit = !!o.sit;
      if (!sit) k.cyl(0.13, 0.15, 0.6, o.pants || 0x4f5866, { parent: g, seg: 6 });
      k.cyl(0.15, 0.18, 0.55, shirt, { parent: g, y: sit ? 0.42 : 0.6, seg: 6 });
      k.sphere(0.15, SKIN, { parent: g, y: sit ? 1.1 : 1.3, seg: 8 });
      if (o.cone !== undefined) {
        k.cone(0.06, 0.2, C.sandstone, { parent: g, x: 0.22, y: sit ? 0.82 : 1.0, rx: Math.PI, shadow: false });
        k.sphere(0.075, scoopColors[o.cone], { parent: g, x: 0.22, y: sit ? 0.86 : 1.04, seg: 8, shadow: false });
      }
      return g;
    };
    person(-7.3 + 0.7, -1.2, C.cornellRed, { sit: true, cone: 0, ry: Math.PI });
    person(-7.3 - 0.7, -1.2, 0x6f8fa6, { sit: true, cone: 1 });
    person(-5.0, -0.9, 0xd9c27a, { sit: true, cone: 2, ry: -Math.PI / 2 });
    person(-0.4 + 0.7, -0.2, 0x7d9a6e, { sit: true, cone: 3, ry: Math.PI });
    person(-2.7, 1.3 - 0.7 - 0.6, C.white, { sit: true, ry: Math.PI / 2 });
    person(3.0, 1.8, C.cornellRed, { cone: 1, ry: 0.6 });
    person(3.7, 2.3, 0x5e6f86, { cone: 0, ry: -2.2 });
    person(-1.2, 3.0, 0xc98b4e, { cone: 2, ry: 1.2 });
    person(6.4, -1.6, 0x8c8aa8, { ry: -0.4 });
    for (const x of [ax - 0.6, ax + 1.2, ax + 3.0]) person(x, -5.05, C.white, { pants: C.white });
    person(ax + 0.2, -3.8, C.cornellRed, { ry: Math.PI });
    person(ax + 0.9, -3.5, 0x6f8fa6, { ry: Math.PI });
    person(ax + 1.6, -3.3, 0xd9c27a, { ry: Math.PI });
    const walker = person(0, 7.4, 0x6f8fa6, { cone: 3, ry: Math.PI / 2 });

    // ---- big ice cream cone sign ----
    const sign = k.sub({ x: 1.0, z: 4.6 });
    k.box(1.0, 0.4, 1.0, C.limestone, { parent: sign });
    k.cyl(0.12, 0.12, 5.2, C.black, { parent: sign, y: 0.4, seg: 8 });
    const cone = k.sub({ parent: sign, y: 5.5 });
    k.cyl(0.95, 0.12, 2.6, C.sandstone, { parent: cone, seg: 12 });
    for (let i = 0; i < 4; i++) k.cyl(0.95 - (i + 0.5) * 0.2, 0.95 - (i + 0.7) * 0.2, 0.06, 0xb8935f, { parent: cone, y: 2.4 - i * 0.55, seg: 12, shadow: false });
    k.cyl(1.0, 1.0, 0.2, 0xe0c290, { parent: cone, y: 2.55, seg: 12 });
    k.sphere(1.0, C.white, { parent: cone, y: 3.15, seg: 14 });
    k.sphere(0.8, 0xe8b4b0, { parent: cone, y: 4.05, seg: 14 });
    k.sphere(0.18, C.cornellRed, { parent: cone, y: 4.95, seg: 8 });

    // ---- lamp posts (Cornell black lanterns) ----
    const lamp = (x, z) => {
      k.cyl(0.06, 0.1, 2.6, C.black, { x, z, seg: 6 });
      k.box(0.3, 0.42, 0.3, C.cream, { x, y: 2.6, z, shadow: false });
      k.pyramid(0.42, 0.42, 0.3, C.black, { x, y: 3.02, z, shadow: false });
    };
    for (const [x, z] of [[-3.6, 6.7], [-0.4, 6.7], [5.8, 6.7], [10.4, 6.7], [4.6, 1.2]]) lamp(x, z);

    // benches and planters on the plaza
    for (const [x, z, ry] of [[6.2, 2.6, 0], [9.2, 2.6, 0], [-2.0, 5.0, 0]]) {
      const b = k.sub({ x, z, ry });
      k.box(1.4, 0.08, 0.45, C.wood, { parent: b, y: 0.38 });
      k.box(1.4, 0.35, 0.06, C.wood, { parent: b, y: 0.5, z: -0.2, shadow: false });
      for (const lx of [-0.55, 0.55]) k.box(0.08, 0.38, 0.4, C.black, { parent: b, x: lx, shadow: false });
    }
    person(6.0, 2.7, 0xb07a8c, { sit: true, cone: 1 });
    for (const [x, z] of [[-4.2, 2.2], [1.6, 2.2]]) {
      k.box(1.0, 0.5, 1.0, C.concrete, { x, z });
      k.sphere(0.45, C.treeDark, { x, y: 0.7, z, seg: 8 });
    }
    // bike rack
    for (let i = 0; i < 3; i++) {
      const r = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.035, 4, 10, Math.PI), k.mat(C.black));
      k.place(r, { x: 9.0 + i * 0.45, y: 0.06, z: 0.6, ry: Math.PI / 2, shadow: false });
    }

    // ---- paddock with grazing Holsteins ----
    const px0 = -11.2, px1 = -4.6, pz0 = 2.1, pz1 = 6.6;
    k.box(px1 - px0, 0.05, pz1 - pz0, C.meadow, { x: (px0 + px1) / 2, z: (pz0 + pz1) / 2, shadow: false });
    const fence = (x0, z0, x1, z1) => {
      const len = Math.hypot(x1 - x0, z1 - z0), n = Math.round(len / 1.1);
      for (let i = 0; i <= n; i++) k.box(0.12, 0.8, 0.12, C.white, { x: x0 + (x1 - x0) * i / n, z: z0 + (z1 - z0) * i / n });
      const ry = Math.atan2(-(z1 - z0), x1 - x0);
      for (const y of [0.35, 0.65]) k.box(len, 0.08, 0.05, C.white, { x: (x0 + x1) / 2, y, z: (z0 + z1) / 2, ry, shadow: false });
    };
    fence(px0, pz0, px1, pz0); fence(px0, pz1, px1, pz1); fence(px0, pz0, px0, pz1); fence(px1, pz0, px1, pz1);

    const heads = [];
    const cow = (x, z, ry, phase) => {
      const g = k.sub({ x, z, ry });
      k.box(1.5, 0.75, 0.72, C.white, { parent: g, y: 0.5 });
      k.box(0.55, 0.5, 0.74, C.black, { parent: g, x: -0.25, y: 0.62, shadow: false });
      k.box(0.35, 0.4, 0.74, C.black, { parent: g, x: 0.45, y: 0.72, shadow: false });
      k.box(0.3, 0.2, 0.3, 0xe8b4b0, { parent: g, x: -0.35, y: 0.32, shadow: false });
      for (const [lx, lz] of [[-0.58, -0.24], [-0.58, 0.24], [0.58, -0.24], [0.58, 0.24]]) k.box(0.16, 0.5, 0.16, C.white, { parent: g, x: lx, z: lz });
      k.box(0.05, 0.6, 0.05, C.black, { parent: g, x: -0.78, y: 0.55, rz: -0.2, shadow: false });
      const h = k.sub({ parent: g, x: 0.68, y: 0.85 });
      k.box(0.42, 0.36, 0.36, C.white, { parent: h, x: 0.24, y: -0.18 });
      k.box(0.2, 0.37, 0.2, C.black, { parent: h, x: 0.14, y: -0.18, z: 0.09, shadow: false });
      k.box(0.18, 0.22, 0.32, 0xe8b4b0, { parent: h, x: 0.5, y: -0.3, shadow: false });
      k.box(0.08, 0.1, 0.62, C.black, { parent: h, x: 0.1, y: -0.04, shadow: false });
      heads.push([h, phase]);
    };
    cow(-9.0, 3.6, 0.4, 0);
    cow(-6.6, 5.0, 2.8, 1.7);

    // a Cornell Dairy milk tanker parked on Tower Road
    const mx = 5.5, mz = 10.1;
    k.box(4.6, 0.3, 1.1, C.granite, { x: mx + 0.3, y: 0.3, z: mz });
    k.cyl(0.55, 0.55, 3.2, METAL, { x: mx + 1.6, y: 1.15, z: mz, rz: Math.PI / 2, seg: 14 });
    k.box(1.1, 1.3, 1.1, C.white, { x: mx + 2.15, y: 0.4, z: mz });
    k.box(0.06, 0.5, 0.9, C.window, { x: mx + 2.7, y: 1.05, z: mz, shadow: false });
    k.box(0.05, 0.25, 1.12, C.cornellRed, { x: mx + 1.7, y: 0.8, z: mz, shadow: false });
    for (const wx of [-1.4, -0.6, 2.2]) for (const s of [-1, 1])
      k.cyl(0.25, 0.25, 0.2, C.black, { x: mx + wx, y: 0.25, z: mz + s * 0.55 - (s < 0 ? 0 : 0.2), rx: Math.PI / 2, seg: 10, shadow: false });

    // hedge along the back
    k.box(20, 0.6, 0.6, C.tree, { x: 0.6, z: -10.9 });

    // ---- trees ----
    for (const [x, z, s] of [[-10.2, 0.3, 0.8], [-3.3, 10.9, 0.0], [8.6, 4.6, 0.85], [10.4, -2.6, 0.75], [-10.8, 7.6, 0.0]]) if (s) k.tree(x, z, { s });
    k.tree(-10.4, -1.6, { s: 0.7, color: C.treeDark });

    // ---- gentle animation ----
    const pose = (t) => {
      cone.rotation.y = t * 0.4;
      for (const [h, p] of heads) h.rotation.z = -0.75 + 0.15 * Math.sin(t * 1.1 + p);
      walker.position.x = -9 + ((t * 0.8) % 20);
    };
    pose(2);
    k.tick((t) => pose(t));
  },
};

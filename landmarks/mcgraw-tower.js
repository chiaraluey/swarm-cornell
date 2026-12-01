// McGraw Tower & Uris Library at the top of Libe Slope.
// +z is west (Libe Slope falls toward West Campus and the lake), +x is south (Ho Plaza side).
export default {
  credit: 'built by agent 6',
  build(k) {
    const { C, THREE } = k;
    const PI = Math.PI;
    const stone = C.sandstone, trim = C.limestone, dark = C.window;
    const bronze = 0xa8834f, pumpkin = 0xd88a45;
    const skin = [0xe2bea0, 0xc89a7c, 0x8f6249];
    const shirts = [C.cornellRed, C.glass, C.cream, C.slate, C.treeGold, C.copper, C.brick, C.white];

    // ---------- Terrain: plateau at y=0, Libe Slope falling away toward +z ----------
    const EDGE = (x) => 2.1 + 0.45 * Math.cos(x * 0.28);
    const H = (x, z) => {
      const d = z - EDGE(x);
      if (d <= 0) return 0;
      const s = Math.min(d / (11.6 - EDGE(x)), 1);
      return -2.5 * (1 - (1 - s) * (1 - s)) + 0.07 * Math.sin(x * 0.9) * Math.sin(z * 0.7) * s;
    };
    k.hideGround();
    const N = 32, P = 24;
    const top = new THREE.PlaneGeometry(P, P, N, N); top.rotateX(-PI / 2);
    const pos = top.attributes.position;
    for (let i = 0; i < pos.count; i++) pos.setY(i, H(pos.getX(i), pos.getZ(i)));
    top.computeVertexNormals();
    const turf = k.place(new THREE.Mesh(top, k.mat(C.grass)));
    turf.userData.noShadow = true;
    const skirt = (pts) => {
      const v = [];
      for (let i = 0; i < pts.length - 1; i++) {
        const [x0, z0] = pts[i], [x1, z1] = pts[i + 1];
        v.push(x0, H(x0, z0), z0, x0, -3, z0, x1, H(x1, z1), z1, x1, H(x1, z1), z1, x0, -3, z0, x1, -3, z1);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals();
      k.place(new THREE.Mesh(g, k.mat(C.grass, { side: THREE.DoubleSide }))).userData.noShadow = true;
    };
    const line = (fn) => Array.from({ length: N + 1 }, (_, i) => fn(-P / 2 + (P * i) / N));
    skirt(line((t) => [t, P / 2])); skirt(line((t) => [t, -P / 2]));
    skirt(line((t) => [P / 2, t])); skirt(line((t) => [-P / 2, t]));

    // Path segments that follow the ground.
    const path = (pts, w = 0.75, color = C.path) => {
      for (let i = 0; i < pts.length - 1; i++) {
        const [x0, z0] = pts[i], [x1, z1] = pts[i + 1];
        const steps = Math.max(1, Math.round(Math.hypot(x1 - x0, z1 - z0) / 0.9));
        for (let j = 0; j < steps; j++) {
          const ax = x0 + (x1 - x0) * j / steps, az = z0 + (z1 - z0) * j / steps;
          const bx = x0 + (x1 - x0) * (j + 1) / steps, bz = z0 + (z1 - z0) * (j + 1) / steps;
          const ay = H(ax, az), by = H(bx, bz), hl = Math.hypot(bx - ax, bz - az);
          const m = k.box(w, 0.1, Math.hypot(hl, by - ay) + 0.12, color, { x: (ax + bx) / 2, y: (ay + by) / 2 - 0.02, z: (az + bz) / 2 });
          m.geometry.translate(0, -0.05, 0);
          m.rotation.set(-Math.atan2(by - ay, hl), Math.atan2(bx - ax, bz - az), 0, 'YXZ');
          m.position.y += 0.05; m.userData.noShadow = true;
        }
      }
    };

    // Small people, benches, lamps.
    let pi = 0;
    const person = (x, z, o = {}) => {
      const g = k.sub({ x, y: o.y ?? H(x, z), z, ry: o.ry || 0 });
      const c = shirts[pi % shirts.length], sk = skin[pi % skin.length]; pi++;
      if (o.sit) {
        k.box(0.22, 0.1, 0.3, C.slate, { parent: g, y: 0, z: 0.1 });
        k.cyl(0.09, 0.12, 0.34, c, { parent: g, y: 0.08, seg: 8 });
        k.sphere(0.09, sk, { parent: g, y: 0.52, seg: 8 });
      } else {
        k.cyl(0.05, 0.07, 0.28, C.slate, { parent: g, seg: 6 });
        k.cyl(0.09, 0.11, 0.32, c, { parent: g, y: 0.26, seg: 8 });
        k.sphere(0.09, sk, { parent: g, y: 0.68, seg: 8 });
      }
      return g;
    };
    const bench = (x, z, ry = 0, y = 0) => {
      const g = k.sub({ x, y, z, ry });
      k.box(0.9, 0.06, 0.3, C.wood, { parent: g, y: 0.22 });
      k.box(0.9, 0.24, 0.05, C.wood, { parent: g, y: 0.3, z: -0.14 });
      for (const s of [-0.38, 0.38]) k.box(0.06, 0.22, 0.28, C.black, { parent: g, x: s });
    };
    const lamp = (x, z) => {
      const y = H(x, z);
      k.cyl(0.05, 0.07, 1.5, C.black, { x, y, z, seg: 6 });
      k.cyl(0.12, 0.08, 0.26, C.cream, { x, y: y + 1.5, z, seg: 8 });
      k.cone(0.15, 0.12, C.black, { x, y: y + 1.76, z, seg: 8 });
    };

    // ---------- Uris Library ----------
    // West wing (A. D. White Library) along the slope edge, with stepped stone gables.
    const LX = -3.6, LW = 11.8, LZ = -1.1, LD = 4.2, WH = 5.5;
    k.box(LW, WH, LD, stone, { x: LX, z: LZ });
    k.box(LW + 0.2, 0.25, LD + 0.2, trim, { x: LX, y: 0, z: LZ });
    k.box(LW + 0.15, 0.18, LD + 0.15, trim, { x: LX, y: WH - 0.2, z: LZ });
    k.roof(LW - 0.2, LD + 0.5, 2.8, C.slate, { x: LX, y: WH, z: LZ });
    for (const ex of [LX - LW / 2 + 0.18, LX + LW / 2 - 0.18]) {
      k.roof(0.36, LD + 0.2, 3.05, stone, { x: ex, y: WH, z: LZ });
      k.box(0.5, 0.35, 0.5, trim, { x: ex, y: WH + 2.95, z: LZ });
    }
    k.windows({ x: -3.55, z: LZ, w: 5.4, d: LD, rows: 1, cols: 7, ww: 0.28, wh: 3.6, y0: 0.7 });
    k.windows({ x: -3.55, z: LZ, w: 5.4, d: LD, rows: 1, cols: 7, ww: 0.28, wh: 0.4, y0: 4.6 });
    k.windows({ x: LX, z: LZ, w: LW, d: LD, face: 'left', rows: 2, cols: 3, ww: 0.4, wh: 1.2, gapY: 2.2, y0: 1 });
    // Cross gables facing the slope.
    for (const [gx, gw] of [[-7.9, 3.4], [0.75, 2.9]]) {
      const gz = 0.2, gd = 2.6;
      k.box(gw, WH, gd, stone, { x: gx, z: gz });
      k.box(gw + 0.15, 0.18, gd + 0.15, trim, { x: gx, y: WH - 0.2, z: gz });
      k.roof(gd - 0.1, gw + 0.4, 2.9, C.slate, { x: gx, y: WH, z: gz - 0.1, ry: PI / 2 });
      k.roof(0.36, gw + 0.1, 3.1, stone, { x: gx, y: WH, z: gz + gd / 2 - 0.18, ry: PI / 2 });
      k.box(0.4, 0.35, 0.4, trim, { x: gx, y: WH + 3.0, z: gz + gd / 2 - 0.18 });
      k.windows({ x: gx, z: gz, w: gw, d: gd, rows: 2, cols: 3, ww: 0.42, wh: 1.5, gapY: 2.1, y0: 0.7 });
      k.windows({ x: gx, z: gz, w: gw * 0.4, d: gd + 0.36, rows: 1, cols: 3, ww: 0.2, wh: 0.55, y0: WH + 0.5 });
    }
    // Older east wing with the arched entrance toward the Arts Quad.
    const BX = -2.5, BZ = -5.9, BW = 9, BD = 5.4, BH = 4.7;
    k.box(BW, BH, BD, stone, { x: BX, z: BZ });
    k.box(BW + 0.2, 0.25, BD + 0.2, trim, { x: BX, z: BZ });
    k.box(BW + 0.15, 0.18, BD + 0.15, trim, { x: BX, y: BH - 0.2, z: BZ });
    k.pyramid(BW + 0.5, BD + 0.5, 2.6, C.slate, { x: BX, y: BH, z: BZ });
    k.windows({ x: BX, z: BZ, w: BW, d: BD, face: 'back', rows: 2, cols: 6, ww: 0.45, wh: 1.1, gapY: 1.9, y0: 0.9 });
    k.windows({ x: BX, z: BZ, w: BW, d: BD, face: 'right', rows: 2, cols: 3, ww: 0.45, wh: 1.1, gapY: 1.9, y0: 0.9 });
    k.windows({ x: BX, z: BZ, w: BW, d: BD, face: 'left', rows: 2, cols: 3, ww: 0.45, wh: 1.1, gapY: 1.9, y0: 0.9 });
    for (const [cx, cz] of [[-6, -6.2], [1, -6.2], [-7.5, -1.1]]) k.box(0.5, 1.2, 0.5, stone, { x: cx, y: 6.4, z: cz });
    // Entrance pavilion with Romanesque arch and steps.
    const EZ = BZ - BD / 2 - 0.6;
    k.box(3.2, 5.6, 1.2, stone, { x: BX, z: EZ });
    k.box(3.35, 0.2, 1.35, trim, { x: BX, y: 5.4, z: EZ });
    k.roof(1.3, 3.4, 1.4, C.slate, { x: BX, y: 5.6, z: EZ, ry: PI / 2 });
    const arch = new THREE.CylinderGeometry(0.55, 0.55, 0.06, 14, 1, false, -PI / 2, PI).rotateX(-PI / 2);
    k.place(new THREE.Mesh(arch, k.mat(dark)), { x: BX, y: 1.6, z: EZ - 0.62 });
    k.box(1.1, 1.6, 0.06, dark, { x: BX, z: EZ - 0.62 });
    const archRing = new THREE.TorusGeometry(0.6, 0.07, 4, 14, PI);
    k.place(new THREE.Mesh(archRing, k.mat(trim)), { x: BX, y: 1.6, z: EZ - 0.62 });
    k.windows({ x: BX, z: EZ, w: 2.2, d: 1.2, face: 'back', rows: 1, cols: 3, ww: 0.32, wh: 0.9, y0: 3.1 });
    for (let s = 0; s < 3; s++) k.box(2.2 - s * 0.3, 0.12, 0.35, C.stone, { x: BX, y: s * 0.12, z: EZ - 0.75 - (2 - s) * 0.3 });

    // ---------- McGraw Tower ----------
    const TX = 5.0, TZ = 1.1, TW = 2.8, R = TW / 2;
    k.box(3.2, 3.7, 3.2, stone, { x: TX, y: -3, z: TZ });
    k.box(3.3, 0.18, 3.3, trim, { x: TX, y: 0.55, z: TZ });
    k.box(TW, 10.6, TW, stone, { x: TX, y: 0.7, z: TZ });
    for (const y of [3.8, 7.4, 9.2]) k.box(TW + 0.12, 0.14, TW + 0.12, trim, { x: TX, y, z: TZ });
    k.box(TW + 0.2, 0.22, TW + 0.2, trim, { x: TX, y: 11.2, z: TZ });
    // Belfry: dark core, corner piers, sill and cornice.
    k.box(2.0, 2.6, 2.0, dark, { x: TX, y: 11.4, z: TZ });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.box(0.45, 2.6, 0.45, stone, { x: TX + sx * (R - 0.225), y: 11.4, z: TZ + sz * (R - 0.225) });
    k.box(TW + 0.3, 0.3, TW + 0.3, trim, { x: TX, y: 14.0, z: TZ });
    k.box(TW + 0.1, 0.12, TW + 0.1, stone, { x: TX, y: 14.3, z: TZ });
    k.pyramid(TW + 0.35, TW + 0.35, 4.6, C.slate, { x: TX, y: 14.42, z: TZ });
    k.cyl(0.04, 0.06, 0.55, C.granite, { x: TX, y: 18.9, z: TZ, seg: 6 });
    const pk = k.sphere(0.17, pumpkin, { x: TX, y: 19.55, z: TZ, seg: 10 });
    pk.scale.y = 0.78;
    k.cyl(0.02, 0.03, 0.1, C.treeDark, { x: TX, y: 19.65, z: TZ, seg: 5 });
    // Entry door at the base (east side, toward the quad).
    k.box(0.9, 1.5, 0.06, dark, { x: TX, y: 0.7, z: TZ - R - 0.02 });

    const hands = [];
    const bells = [];
    for (let f = 0; f < 4; f++) {
      const g = k.sub({ x: TX, z: TZ, ry: f * PI / 2 });
      const o = { parent: g };
      // Slit windows up the shaft.
      for (const y of [2.0, 5.2, 8.0]) k.box(0.22, 0.75, 0.06, dark, { ...o, y, z: R + 0.01 });
      // Clock face.
      k.cyl(0.8, 0.8, 0.05, C.granite, { ...o, y: 10.2, z: R, rx: PI / 2, seg: 24 });
      k.cyl(0.72, 0.72, 0.05, C.cream, { ...o, y: 10.2, z: R + 0.03, rx: PI / 2, seg: 24 });
      for (let h = 0; h < 12; h++) {
        const a = h * PI / 6, l = h % 3 ? 0.08 : 0.15;
        k.box(0.04, l, 0.02, C.black, { ...o, x: Math.sin(a) * (0.62 - l / 2), y: 10.2 + Math.cos(a) * (0.62 - l / 2) - l / 2, z: R + 0.09, rz: -a });
      }
      const hub = k.sub({ ...o, y: 10.2, z: R + 0.1 });
      const hr = k.box(0.07, 0.36, 0.02, C.black, { parent: hub });
      const mn = k.box(0.05, 0.56, 0.02, C.black, { parent: hub, z: 0.02 });
      hands.push([hr, mn]);
      // Belfry: three arched openings per side, a bell in each.
      for (const u of [-0.355, 0.355]) k.box(0.22, 1.7, 0.4, stone, { ...o, x: u, y: 11.6, z: R - 0.2 });
      k.box(TW, 0.2, 0.4, trim, { ...o, y: 11.4, z: R - 0.2 });
      k.box(TW, 0.7, 0.4, stone, { ...o, y: 13.3, z: R - 0.2 });
      for (const u of [-0.71, 0, 0.71]) {
        k.place(new THREE.Mesh(new THREE.CylinderGeometry(0.245, 0.245, 0.04, 10, 1, false, -PI / 2, PI).rotateX(-PI / 2), k.mat(dark)), { ...o, x: u, y: 13.3, z: R + 0.01 });
        const b = k.sub({ ...o, x: u, y: 12.95, z: 1.15 });
        k.cyl(0.07, 0.15, 0.24, bronze, { parent: b, y: -0.3, seg: 10 });
        k.sphere(0.07, bronze, { parent: b, y: -0.06, seg: 8 });
        bells.push(b);
      }
    }
    // Low connector between library and tower.
    k.box(1.4, 4.4, 2.4, stone, { x: 3.0, z: -0.3 });
    k.roof(1.4, 2.6, 1.0, C.slate, { x: 3.0, y: 4.4, z: -0.3 });
    // Stone retaining wall where the tower meets the slope.
    k.box(4.5, 0.9, 0.35, C.stone, { x: TX + 3.3, y: -0.5, z: 2.6, ry: -0.25 });

    // ---------- Uris overlook: curved terrace built into the slope ----------
    const OX = LX, OZ = LZ + LD / 2, OR = 4.0;
    k.place(new THREE.Mesh(new THREE.CylinderGeometry(OR, OR, 0.22, 28, 1, false, -PI / 2, PI), k.mat(C.path)), { x: OX, y: 0.11, z: OZ });
    k.place(new THREE.Mesh(new THREE.CylinderGeometry(OR, OR, 2.8, 28, 1, true, -PI / 2, PI), k.mat(C.concrete, { side: THREE.DoubleSide })), { x: OX, y: -1.18, z: OZ });
    k.place(new THREE.Mesh(new THREE.CylinderGeometry(OR + 0.03, OR + 0.03, 0.55, 28, 1, true, -PI / 2 + 0.5, PI - 1.0), k.mat(C.glass, { side: THREE.DoubleSide })), { x: OX, y: -0.9, z: OZ }).userData.noShadow = true;
    const rail = new THREE.TorusGeometry(OR - 0.1, 0.03, 4, 28, PI).rotateX(PI / 2);
    k.place(new THREE.Mesh(rail, k.mat(C.black)), { x: OX, y: 0.75, z: OZ });
    for (let i = 0; i <= 12; i++) {
      const a = -PI / 2 + PI * i / 12;
      k.cyl(0.025, 0.025, 0.53, C.black, { x: OX + Math.sin(a) * (OR - 0.1), y: 0.22, z: OZ + Math.cos(a) * (OR - 0.1), seg: 4 });
    }
    bench(OX - 1.6, OZ + 1.4, 0, 0.22); bench(OX + 1.6, OZ + 1.4, 0, 0.22);
    person(OX - 1.6, OZ + 1.42, { sit: true, y: 0.42 });
    person(OX + 0.5, OZ + 3.4, { y: 0.22 }); person(OX + 0.85, OZ + 3.3, { y: 0.22 });
    person(OX - 2.4, OZ + 2.6, { y: 0.22, ry: 0.6 });

    // ---------- Grounds ----------
    // Ho Plaza side walk up to the tower, and the walk past the entrance.
    k.box(5.2, 0.06, 6.6, C.path, { x: 9.0, z: -2.0 }).userData.noShadow = true;
    k.box(23.8, 0.06, 1.3, C.path, { x: 0, z: -10.85 }).userData.noShadow = true;
    k.box(1.4, 0.06, 1.0, C.path, { x: BX, z: -9.8 }).userData.noShadow = true;
    path([[8.2, 1.3], [7.6, 3.6], [3.5, 6.5], [-2.0, 8.6], [-11.6, 10.6]]);
    path([[10.6, 1.3], [10.4, 11.6]], 0.7);
    path([[-9.6, 2.6], [-11.6, 5.4]], 0.6);
    for (const [x, z] of [[7.0, -4.8], [11.0, -4.8], [7.0, 0.6], [11.0, 0.6], [-8.5, -10.0], [3.5, -10.0]]) lamp(x, z);
    bench(9.0, -5.0, 0); bench(11.1, -2.0, -PI / 2);
    person(9.0, -4.98, { sit: true, y: 0.2 });
    person(8.0, -1.0, { ry: 0.4 }); person(8.3, -1.2, { ry: -2.4 });
    // People sitting on the slope, enjoying the view.
    for (const [x, z, r] of [[1.2, 5.3, 0], [1.6, 5.4, 0.2], [-8.0, 6.6, -0.3], [6.5, 7.6, 0.4]]) person(x, z, { sit: true, ry: r });
    const w1 = person(-6, -10.8, { ry: PI / 2 }), w2 = person(4, -10.7, { ry: -PI / 2 });
    const hiker = person(10.5, 4, {});

    // Trees: pines by the library, maples down the slope.
    for (const [x, z, s] of [[-10.6, -1.0, 0.9], [-10.2, -5.0, 1.0], [2.6, -9.4, 0.8]]) k.tree(x, z, { s, kind: 'pine', color: C.treeDark });
    for (const [x, z, s, c] of [[-5.5, 9.8, 1.0, C.tree], [-9.5, 9.0, 0.85, C.treeGold], [4.5, 9.8, 0.9, C.tree], [8.5, 9.0, 0.8, C.treeAutumn],
      [-10.4, -8.2, 0.8, C.tree], [10.5, -8.5, 0.9, C.tree], [7.6, -8.8, 0.75, C.treeGold], [0.2, 10.8, 0.7, C.tree]]) {
      k.tree(x, z, { s, color: c, y: H(x, z) - 0.05 });
    }

    // Birds circling the tower.
    const birds = [0, 1, 2].map(() => {
      const g = k.sub();
      const wl = k.box(0.3, 0.02, 0.1, C.granite, { parent: g, x: -0.15 });
      const wr = k.box(0.3, 0.02, 0.1, C.granite, { parent: g, x: 0.15 });
      wl.geometry.translate(-0.15, 0, 0); wr.geometry.translate(0.15, 0, 0);
      wl.position.x = wr.position.x = 0;
      return [g, wl, wr];
    });

    k.tick((t) => {
      const min = 10 * 60 + 8 + t * 1.5;
      for (const [hr, mn] of hands) { mn.rotation.z = -(min % 60) / 60 * 2 * PI; hr.rotation.z = -(min / 720) * 2 * PI; }
      bells.forEach((b, i) => { b.rotation.x = 0.06 * Math.sin(t * 2 + i); });
      birds.forEach(([g, wl, wr], i) => {
        const a = t * 0.35 + i * 0.5, r = 4.2 + i * 0.4;
        g.position.set(TX + Math.cos(a) * r, 15.5 + i * 0.5 + Math.sin(t + i) * 0.2, TZ + Math.sin(a) * r);
        g.rotation.y = -a;
        const f = Math.sin(t * 7 + i * 2) * 0.5;
        wl.rotation.z = f; wr.rotation.z = -f;
      });
      const p = (Math.sin(t * 0.25) + 1) / 2;
      w1.position.x = -9 + p * 7; w1.rotation.y = Math.cos(t * 0.25) > 0 ? PI / 2 : -PI / 2;
      w2.position.x = 9 - p * 6; w2.rotation.y = Math.cos(t * 0.25) > 0 ? -PI / 2 : PI / 2;
      const hz = 2.5 + ((t * 0.4) % 8.5);
      hiker.position.set(10.5 - (hz - 1.3) * 0.022, H(10.5, hz), hz);
    });
  },
};

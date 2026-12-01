// Fall Creek gorge and the pedestrian suspension bridge (1913, rebuilt 1960).
export default {
  credit: 'built by agent 2',
  build(k) {
    const { C, THREE } = k;
    k.hideGround();
    const start = k.group.children.length;
    const SHALE = 0x87847e, SHALE_D = 0x706e6a, SILT = 0xa6a196;
    const TOP = 4.5, BOT = -3, E = 12;
    const zc = (x) => 0.8 * Math.sin(x * 0.22 + 0.3);
    const hwAt = (y) => 2.8 + 4.2 * Math.pow((y - BOT) / (TOP - BOT), 1.5);
    const noise = (x, i) => 0.3 * Math.sin(x * 0.9 + i * 1.7) + 0.18 * Math.sin(x * 2.3 + i * 0.6);

    // Layered shale walls: each stratum is one extruded slab with a ragged gorge edge.
    const layers = [];
    let y = BOT, i = 0;
    while (y < TOP - 0.01) {
      const hard = i % 3 === 2;
      const h = Math.min(hard ? 0.3 : 0.55 + 0.25 * Math.abs(Math.sin(i * 2.1)), TOP - y);
      layers.push({ y, h, hard, i });
      y += h; i++;
    }
    const edge = (x, L, side) => {
      const hw = hwAt(L.y + L.h) + noise(x, L.i * (side > 0 ? 1.3 : 1)) - (L.hard ? 0.28 : 0);
      return zc(x) + side * hw;
    };
    const slab = (L, side, color) => {
      const s = new THREE.Shape();
      const pts = [];
      for (let x = -E; x <= E + 0.001; x += 1) pts.push([x, edge(x, L, side)]);
      s.moveTo(-E, -side * E);
      for (const [x, z] of pts) s.lineTo(x, -z);
      s.lineTo(E, -(side * E));
      s.closePath();
      const g = new THREE.ExtrudeGeometry(s, { depth: L.h, bevelEnabled: false });
      g.rotateX(-Math.PI / 2);
      return k.place(new THREE.Mesh(g, k.mat(color)), { y: L.y });
    };
    const strata = [SHALE, SHALE_D, SILT, SHALE, C.granite, SILT];
    for (const L of layers) for (const side of [-1, 1]) slab(L, side, L.hard ? SILT : strata[(L.i + (side > 0 ? 1 : 0)) % strata.length]);
    // Grass on the rims.
    const cap = { y: TOP, h: 0.3, hard: false, i: layers.length - 1 };
    for (const side of [-1, 1]) slab(cap, side, C.grass);
    const rim = (x, side) => edge(x, layers[layers.length - 1], side);

    // Creek bed, upper pool, waterfall and lower creek.
    const FX = 4.6, UP = -0.5;
    k.box(2 * E - 0.1, 0.35, 8, C.granite, { y: BOT });
    for (const L of layers) if (L.y < UP) {
      k.box(E + FX, Math.min(L.h, UP - L.y), 9, L.hard ? SILT : strata[L.i % strata.length], { x: (-E + FX) / 2, y: L.y });
    }
    for (let j = 0; j < 2; j++) k.box(0.45, 0.22, 4.8 - j * 0.8, SILT, { x: FX + 0.1 + j * 0.3, y: UP - 1.0 - j * 0.9, z: zc(FX) });
    k.water(E + FX - 0.05, 8, { x: (-E + FX) / 2 - 0.02, y: UP + 0.06 });
    k.water(E - FX - 0.05, 8, { x: (E + FX) / 2, y: BOT + 0.3, color: C.waterDeep });
    const fallMat = k.mat(C.foam, { transparent: true, opacity: 0.85 });
    const fall = new THREE.Mesh(new THREE.BoxGeometry(0.25, UP - BOT, 4), fallMat);
    k.place(fall, { x: FX + 0.15, y: BOT + (UP - BOT) / 2 + 0.05, z: zc(FX) });
    k.box(0.5, 0.08, 4.2, C.foam, { x: FX - 0.1, y: UP + 0.2, z: zc(FX), shadow: false });
    const streaks = [];
    for (let j = 0; j < 7; j++) {
      const m = k.box(0.12, 0.7, 0.18, C.white, { x: FX + 0.3, y: 0, z: zc(FX) - 1.6 + j * 0.53, shadow: false });
      streaks.push(m);
    }
    const pool = k.cyl(1.9, 2.1, 0.12, C.foam, { x: FX + 1.6, y: BOT + 0.55, z: zc(FX), seg: 12 });
    pool.scale.set(0.8, 1, 1.4);
    k.tick((t) => {
      streaks.forEach((m, j) => {
        const p = (t * 0.55 + j * 0.37) % 1;
        m.position.y = UP - 0.6 - p * (UP - BOT - 0.4);
        m.position.x = FX + 0.3 + p * 0.25;
      });
      pool.scale.x = 0.8 + Math.sin(t * 2) * 0.05;
    });
    // Boulders.
    for (const [bx, bz, r] of [[1, -1.4, 0.45], [4.5, 1.2, 0.55], [7.5, -0.6, 0.4], [-8, 1.6, 0.4], [10, 1.6, 0.5], [-1.5, 1.7, 0.35]]) {
      const b = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), k.mat(C.stone));
      k.place(b, { x: bx, y: (bx < FX ? UP : BOT) + 0.3, z: zc(bx) + bz, rx: bx, ry: bz });
    }

    // Suspension bridge across the top.
    const BX = 2, Z0 = zc(BX) - 8.6, Z1 = zc(BX) + 8.8, DY = TOP + 0.3, TH = 3.6;
    const L = Z1 - Z0, zm = (Z0 + Z1) / 2;
    const steel = C.slate;
    k.box(0.9, 0.14, L, C.concrete, { x: BX, y: DY, z: zm });
    k.box(0.2, 0.35, L, steel, { x: BX - 0.45, y: DY - 0.3, z: zm });
    k.box(0.2, 0.35, L, steel, { x: BX + 0.45, y: DY - 0.3, z: zm });
    for (const zt of [Z0, Z1]) {
      for (const dx of [-0.6, 0.6]) k.box(0.2, TH, 0.28, steel, { x: BX + dx, y: TOP, z: zt });
      k.box(1.5, 0.22, 0.32, steel, { x: BX, y: TOP + TH - 0.1, z: zt });
      k.box(1.4, 0.14, 0.24, steel, { x: BX, y: TOP + 2.2, z: zt });
      k.box(1.8, 0.3, 0.9, C.concrete, { x: BX, y: TOP - 0.1, z: zt });
    }
    const sag = 2.9;
    const cableY = (z) => TOP + TH - 0.1 - sag * (1 - Math.pow((z - zm) / (L / 2), 2));
    for (const dx of [-0.5, 0.5]) {
      const pts = [];
      for (let s = 0; s <= 24; s++) { const z = Z0 + (L * s) / 24; pts.push(new THREE.Vector3(BX + dx, cableY(z), z)); }
      k.place(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.05, 5), k.mat(C.black)));
      for (const [za, zb] of [[Z0, -E + 0.7], [Z1, E - 0.7]]) {
        const a = new THREE.Vector3(BX + dx, TOP + TH - 0.1, za), b = new THREE.Vector3(BX + dx * 1.6, TOP + 0.2, zb);
        k.place(new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(a, b), 1, 0.05, 5), k.mat(C.black)));
      }
      for (let z = Z0 + 0.7; z < Z1 - 0.5; z += 0.7) {
        const h = cableY(z) - (DY + 0.14);
        k.box(0.03, h, 0.03, C.black, { x: BX + dx, y: DY + 0.14, z, shadow: false });
      }
    }
    for (const za of [-E + 0.7, E - 0.7]) k.box(2.2, 0.4, 0.8, C.concrete, { x: BX, y: TOP, z: za });
    // Tall mesh railings.
    const meshMat = k.mat(C.granite, { transparent: true, opacity: 0.35 });
    for (const dx of [-0.44, 0.44]) {
      const panel = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.55, L - 0.3), meshMat);
      panel.userData.noShadow = true;
      k.place(panel, { x: BX + dx, y: DY + 0.14 + 0.3, z: zm });
      k.box(0.05, 0.05, L - 0.3, steel, { x: BX + dx, y: DY + 0.7, z: zm });
    }
    // Safety net slung below the deck.
    const net = [];
    const NY = DY - 1.3, nz0 = Z0 + 2.4, nz1 = Z1 - 2.4;
    for (let x = -1.5; x <= 1.51; x += 0.3) net.push(new THREE.Vector3(BX + x, NY, nz0), new THREE.Vector3(BX + x, NY, nz1));
    for (let z = nz0; z <= nz1 + 0.01; z += 0.6) net.push(new THREE.Vector3(BX - 1.5, NY, z), new THREE.Vector3(BX + 1.5, NY, z));
    k.place(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(net), new THREE.LineBasicMaterial({ color: C.granite })));

    // Paths, lamps, benches.
    k.box(1.2, 0.06, Z0 + E, C.path, { x: BX, y: TOP + 0.3, z: (Z0 - E) / 2 });
    k.box(1.2, 0.06, E - Z1, C.path, { x: BX, y: TOP + 0.3, z: (Z1 + E) / 2 });
    for (const [lx, lz] of [[BX - 1.2, Z0 - 1.2], [BX + 1.2, Z1 + 1.2]]) {
      k.cyl(0.06, 0.08, 1.8, C.black, { x: lx, y: TOP + 0.3, z: lz, seg: 6 });
      k.sphere(0.18, C.cream, { x: lx, y: TOP + 2.15, z: lz, seg: 8 });
    }
    const bench = (x, z, ry) => {
      const g = k.sub({ x, y: TOP + 0.3, z, ry });
      k.box(1.2, 0.08, 0.4, C.wood, { y: 0.35, parent: g });
      k.box(1.2, 0.35, 0.07, C.wood, { y: 0.45, z: -0.2, parent: g });
      for (const dx of [-0.5, 0.5]) k.box(0.06, 0.35, 0.36, C.black, { x: dx, parent: g });
    };
    bench(-3.5, rim(-3.5, -1) - 1.4, 0);
    bench(7, rim(7, 1) + 1.4, Math.PI);

    // People.
    const person = (x, z, shirt, o = {}) => {
      const g = k.sub({ x, y: o.y ?? DY + 0.14, z, ry: o.ry || 0 });
      k.box(0.16, 0.32, 0.1, C.black, { parent: g });
      k.cyl(0.1, 0.12, 0.32, shirt, { y: 0.32, parent: g, seg: 6 });
      k.sphere(0.09, 0xe2c4a8, { y: 0.74, parent: g, seg: 8 });
      if (o.pack) k.box(0.16, 0.2, 0.08, o.pack, { y: 0.36, z: -0.12, parent: g });
      return g;
    };
    person(BX - 0.2, zm - 2.5, C.cornellRed, { ry: Math.PI / 2 });
    person(BX + 0.15, zm - 2.2, C.sandstone, { ry: -Math.PI / 2 });
    person(BX + 0.2, zm + 3.5, C.copper, { pack: C.slate });
    const walker = person(BX - 0.15, zm, C.gold, { pack: C.brickDark });
    k.tick((t) => { walker.position.z = zm + Math.sin(t * 0.12 - 0.24) * (L / 2 - 1); walker.rotation.y = Math.cos(t * 0.12 - 0.24) > 0 ? 0 : Math.PI; });
    person(-3.2, rim(-3.5, -1) - 1.3, C.slate, { y: TOP + 0.3 });
    person(-3.8, rim(-3.5, -1) - 1.3, C.brick, { y: TOP + 0.3 });
    person(9.5, zc(9.5) + 1.9, C.treeDark, { y: BOT + 0.35, ry: -1.2, pack: C.gold });
    person(-6, zc(-6) - 2.2, C.cornellRed, { y: UP + 0.06, ry: 2 });
    // Stone wall along the rim at the south end of the bridge.
    for (let x = BX + 1.6; x < BX + 6; x += 1.1) k.box(1, 0.35, 0.3, C.limestone, { x, y: TOP + 0.3, z: rim(x, -1) - 0.4 });
    person(BX - 1.6, Z1 + 2.5, C.cream, { y: TOP + 0.3, pack: C.cornellRed });

    // Autumn woods on the rims, hemlocks clinging to ledges.
    const leaf = [C.treeAutumn, C.treeGold, C.tree, C.treeAutumn, C.treeDark, C.treeGold];
    let n = 0;
    for (const side of [-1, 1]) for (let x = -10.5; x <= 10.5; x += 2.3) {
      for (const off of [1.6, 4.2]) {
        const tx = x + (off > 2 ? 1.1 : 0) + Math.sin(x * 3 + side) * 0.4;
        const tz = rim(tx, side) + side * (off + Math.sin(x * 1.7) * 0.5);
        if (Math.abs(tx - BX) < 1.6 || Math.abs(tz) > 11 || Math.abs(tx) > 11) continue;
        if ((side < 0 && tx > 3 && off < 2) || (side < 0 && Math.abs(tx + 3.5) < 1.2 && off < 2) || (side > 0 && Math.abs(tx - 7) < 1.2 && off < 2)) continue;
        const pine = n % 4 === 3;
        k.tree(tx, tz, { y: TOP + 0.3, s: 0.65 + 0.2 * Math.abs(Math.sin(n * 1.3)), color: pine ? C.treeDark : leaf[n % leaf.length], kind: pine ? 'pine' : undefined });
        n++;
      }
    }
    for (const [hx, li, side] of [[-8, 9, -1], [6, 7, 1], [9, 11, -1], [-1, 5, 1], [-10, 8, 1]]) {
      const Lr = layers[Math.min(li, layers.length - 2)];
      k.tree(hx, edge(hx, Lr, side) + side * 0.25, { y: Lr.y + Lr.h, s: 0.4, color: C.treeDark, kind: 'pine' });
    }

    // Run the gorge front to back so the default camera looks up the creek to the falls.
    const pivot = new THREE.Group();
    pivot.rotation.y = -Math.PI / 2;
    for (const m of k.group.children.slice(start)) pivot.add(m);
    k.group.add(pivot);
  },
};

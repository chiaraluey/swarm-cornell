// Willard Straight Hall (1925, William Adams Delano): Cornell's Collegiate Gothic student union,
// grey llenroc bluestone under slate, on the brow of Libe Slope.
// Plot axes: -z is Ho Plaza (entrance gable), +z is the terrace and lawn falling toward the lake.
export default {
  credit: 'built by agent 5',
  build(k) {
    const { C, THREE } = k;
    const WALL = 0xa59e92, TRIM = C.limestone, P = 1.6;           // P: plaza level above the slope
    const SLOPE = Math.atan(P / 7);
    const lawnY = (z) => P * Math.min(1, Math.max(0, (11.5 - z) / 7));

    // ---- terrain: upper campus level, then the lawn dropping toward the lake
    k.box(23.98, P, 16, C.grass, { y: 0, z: -3.5 });
    const s = new THREE.Shape();
    s.moveTo(4.5, 0); s.lineTo(11.5, 0); s.lineTo(4.5, P); s.closePath();
    const wg = new THREE.ExtrudeGeometry(s, { depth: 23.98, bevelEnabled: false });
    wg.rotateY(-Math.PI / 2); wg.translate(11.99, 0, 0);
    k.place(new THREE.Mesh(wg, k.mat(C.grass)), {});
    k.box(14, 0.04, 7.5, C.path, { x: 4.5, y: P, z: -7.75 });          // Ho Plaza paving

    // ---- gabled parapet roof helper (ridge along x, or z when along='z')
    const gableRoof = (x, y, z, len, span, h, along) => {
      const ry = along === 'z' ? Math.PI / 2 : 0;
      const g = k.sub({ x, y, z, ry });
      k.roof(len - 0.5, span + 0.4, h, C.slate, { parent: g });
      for (const e of [-1, 1]) {
        k.roof(0.35, span + 0.15, h + 0.35, WALL, { parent: g, x: e * (len / 2 - 0.1) });
        k.box(0.3, 0.5, 0.3, TRIM, { parent: g, x: e * (len / 2 - 0.1), y: h + 0.25 });
      }
      return g;
    };
    // pointed-arch window facing local +z; ry turns it to other faces
    const arch = (x, y, z, ry, w, h, color = C.window) => {
      const g = k.sub({ x, y, z, ry });
      const d = w / Math.SQRT2, t = (w + 0.24) / Math.SQRT2;
      k.box(w + 0.24, h, 0.1, TRIM, { parent: g, y: -0.12, z: 0.02, shadow: false });
      k.box(t, t, 0.1, TRIM, { parent: g, y: h - 0.12 - t / 2, z: 0.02, rz: Math.PI / 4, shadow: false }).geometry.translate(0, 0, 0);
      k.box(w, h, 0.12, color, { parent: g, z: 0.05, shadow: false });
      const top = k.box(d, d, 0.12, color, { parent: g, y: h - d / 2, z: 0.05, shadow: false });
      top.rotation.z = Math.PI / 4;
      k.box(0.07, h + w * 0.4, 0.14, TRIM, { parent: g, z: 0.07, shadow: false });
      k.box(w, 0.07, 0.14, TRIM, { parent: g, y: h * 0.62, z: 0.07, shadow: false });
      return g;
    };

    // ---- main block: Memorial Room wing along x
    const MX = -1.5, MZ = -1, MW = 13, MD = 6, MH = P + 6.5;
    k.box(MW, MH, MD, WALL, { x: MX, z: MZ });
    gableRoof(MX, MH, MZ, MW + 0.4, MD, 4, 'x');

    // ---- entrance hall: cross wing along z, great window gable on Ho Plaza
    const EX = 7.5, EZ = -3.25, EW = 5, ED = 11.5, EH = P + 7;
    k.box(EW, EH, ED, WALL, { x: EX, z: EZ });
    gableRoof(EX, EH, EZ, ED + 0.3, EW, 4.4, 'z');

    // ---- the tower, in the corner by the entrance
    const TX = 3.4, TZ = -5.6, TW = 3.2, TH = 15;
    k.box(TW, TH, TW, WALL, { x: TX, z: TZ });
    k.box(TW + 0.3, 0.3, TW + 0.3, TRIM, { x: TX, y: TH, z: TZ });

    // ---- theatre wing at the north end
    k.box(3, P + 4.2, 4.8, WALL, { x: -9.5, z: -1 });
    gableRoof(-9.5, P + 4.2, -1, 5, 3, 2.4, 'z');

    // ---- Memorial Room: tall pointed windows and buttresses over the lake
    const FZ = MZ + MD / 2;
    [-6.8, -4.4, -2.0, 0.4, 2.8].forEach((x) => arch(x, P + 2.7, FZ, 0, 1.15, 2.9));
    [-8, -5.6, -3.2, -0.8, 1.6, 4.0].forEach((x) => {
      k.box(0.45, MH - 0.6, 0.5, WALL, { x, z: FZ + 0.25 });
      k.box(0.45, 0.25, 0.3, TRIM, { x, y: MH - 0.6, z: FZ + 0.15 });
    });
    k.windows({ x: MX - 0.2, y: P, z: MZ, w: MW - 2.6, d: MD, face: 'front', rows: 1, cols: 5, ww: 0.75, wh: 0.9, y0: 0.6 });
    k.box(MW, 0.18, 0.2, TRIM, { x: MX, y: MH - 0.18, z: FZ + 0.05 });
    k.windows({ x: -3.1, y: P, z: MZ, w: 9.6, d: MD, face: 'back', rows: 2, cols: 6, ww: 0.6, wh: 1.1, y0: 1.2, gapY: 2.4 });

    // ---- entrance gable on Ho Plaza: great window, shields, arched door, steps
    const BZ = EZ - ED / 2;
    arch(EX, P + 2.9, BZ, Math.PI, 2.3, 4.4);
    const door = k.sub({ x: EX, y: P, z: BZ, ry: Math.PI });
    k.box(1.9, 2.2, 0.3, TRIM, { parent: door, z: 0.05 });
    k.box(1.2, 1.6, 0.12, C.black, { parent: door, z: 0.2 });
    k.box(0.85, 0.85, 0.12, C.black, { parent: door, y: 1.6 - 0.42, z: 0.2, rz: Math.PI / 4 });
    [C.cornellRed, C.slate, C.gold, C.copper, C.cornellRed, C.slate, C.gold].forEach((c, i) =>
      k.box(0.18, 0.24, 0.06, c, { parent: door, x: -0.72 + i * 0.24, y: 2.35, z: 0.12, shadow: false }));
    for (let i = 0; i < 3; i++) k.box(2.8 - i * 0.3, 0.1, 0.35, C.stone, { x: EX, y: P + i * 0.1, z: BZ - 0.75 + i * 0.3 });
    k.windows({ x: EX, y: P, z: EZ, w: EW, d: ED, face: 'back', rows: 2, cols: 2, ww: 0.4, wh: 1, y0: 0.8, gapY: 2.6 });
    arch(EX, P + 2.6, EZ + ED / 2, 0, 1.8, 3.6);
    k.windows({ x: EX, y: P, z: EZ, w: EW, d: ED, face: 'right', rows: 3, cols: 5, ww: 0.7, wh: 1.1, y0: 0.7, gapY: 2.1 });
    k.box(0.6, 1.9, 1.7, TRIM, { x: EX + EW / 2 + 0.3, y: P + 2.4, z: -1.2 });                       // oriel
    k.windows({ x: EX + EW / 2 + 0.3, y: P + 2.4, z: -1.2, w: 0.6, d: 1.7, face: 'right', rows: 1, cols: 3, ww: 0.4, wh: 1.2, y0: 0.35 });
    k.box(0.8, 0.15, 1.9, TRIM, { x: EX + EW / 2 + 0.35, y: P + 4.3, z: -1.2 });

    // ---- tower: lancet belfry openings, battlements, corner pinnacles, flag
    for (const [ry, dx, dz] of [[0, 0, 1], [Math.PI, 0, -1], [Math.PI / 2, 1, 0], [-Math.PI / 2, -1, 0]]) {
      for (const o of [-0.65, 0.65]) {
        arch(TX + dx * TW / 2 + dz * o, TH - 3.6, TZ + dz * TW / 2 - dx * o, ry, 0.5, 2.1);
        arch(TX + dx * TW / 2 + dz * o, TH - 8.4, TZ + dz * TW / 2 - dx * o, ry, 0.35, 1.0);
      }
    }
    for (let i = 0; i < 5; i++) {
      const u = -TW / 2 + 0.1 + i * (TW - 0.2) / 4;
      for (const [x, z] of [[u, -TW / 2], [u, TW / 2], [-TW / 2, u], [TW / 2, u]])
        k.box(0.42, 0.5, 0.42, WALL, { x: TX + x * 0.98, y: TH + 0.3, z: TZ + z * 0.98 });
    }
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      k.box(0.5, 0.7, 0.5, WALL, { x: TX + x * TW / 2, y: TH + 0.3, z: TZ + z * TW / 2 });
      k.pyramid(0.5, 0.5, 0.9, TRIM, { x: TX + x * TW / 2, y: TH + 1, z: TZ + z * TW / 2 });
    }
    k.cyl(0.04, 0.04, 2.4, C.white, { x: TX, y: TH + 0.3, z: TZ, seg: 6 });
    const flag = k.sub({ x: TX, y: TH + 2.05, z: TZ });
    k.box(1.0, 0.55, 0.03, C.cornellRed, { parent: flag, x: 0.52 });
    k.tick((t) => { flag.rotation.y = 0.5 + Math.sin(t * 1.7) * 0.18; flag.children[0].rotation.y = Math.sin(t * 3.1) * 0.12; });

    // ---- chimneys and dormers
    for (const [x, z, h] of [[-5.6, MZ + 0.8, 5.2], [1.2, MZ + 0.8, 5.2], [EX + 1.6, -6.5, 5.6]]) {
      k.box(0.8, h, 1.1, WALL, { x, y: (x > 5 ? EH : MH) + 0.6, z });
      k.box(1.0, 0.2, 1.3, TRIM, { x, y: (x > 5 ? EH : MH) + 0.6 + h, z });
      k.box(0.25, 0.4, 0.25, C.brickDark, { x: x - 0.2, y: (x > 5 ? EH : MH) + 0.8 + h, z });
    }
    for (const x of [-7.2, -3.2, 2.6]) {
      const dz = FZ - 0.8, dy = MH + 0.9;
      k.box(0.8, 0.8, 0.9, WALL, { x, y: dy - 0.3, z: dz });
      k.roof(0.95, 1.0, 0.55, C.slate, { x, y: dy + 0.5, z: dz, ry: Math.PI / 2 });
      k.box(0.45, 0.5, 0.05, C.window, { x, y: dy - 0.05, z: dz + 0.46, shadow: false });
    }

    // ---- theatre wing
    k.windows({ x: -9.5, y: P, z: -1, w: 3, d: 4.8, face: 'left', rows: 1, cols: 3, ww: 0.5, wh: 1.2, y0: 1.2 });
    arch(-9.5, P + 1.6, 1.4, 0, 0.9, 1.6);

    // ---- little people, lamps, benches
    const SKIN = 0xd9b99b, CLOTHES = [C.cornellRed, C.slate, C.cream, C.treeDark, C.wood, C.white, C.gold, C.granite];
    const person = (x, y, z, i, o = {}) => {
      const g = k.sub({ x, y, z, ry: o.ry || 0, parent: o.parent });
      if (!o.sit) k.cyl(0.08, 0.09, 0.32, C.black, { parent: g, seg: 6 });
      k.cyl(0.11, 0.14, 0.34, CLOTHES[i % CLOTHES.length], { parent: g, y: o.sit ? 0.12 : 0.32, seg: 7 });
      k.sphere(0.1, SKIN, { parent: g, y: (o.sit ? 0.12 : 0.32) + 0.44, seg: 8 });
      return g;
    };
    const lamp = (x, y, z) => {
      k.cyl(0.04, 0.06, 1.5, C.black, { x, y, z, seg: 6 });
      k.sphere(0.13, C.cream, { x, y: y + 1.6, z, seg: 8 });
    };
    const bench = (x, y, z, ry = 0) => {
      const g = k.sub({ x, y, z, ry });
      k.box(0.9, 0.06, 0.3, C.wood, { parent: g, y: 0.22 });
      k.box(0.9, 0.25, 0.05, C.wood, { parent: g, y: 0.28, z: -0.14 });
      for (const e of [-0.38, 0.38]) k.box(0.05, 0.22, 0.28, C.black, { parent: g, x: e });
      return g;
    };

    // ---- terrace over the slope: paving, parapet with flowers, cafe umbrellas
    const TZ0 = FZ, TZ1 = 4.5;
    k.box(MW, 0.1, TZ1 - TZ0, C.stone, { x: MX, y: P, z: (TZ0 + TZ1) / 2 });
    k.box(MW, 0.5, 0.25, WALL, { x: MX, y: P, z: TZ1 - 0.125 });
    k.box(MW + 0.1, 0.06, 0.32, TRIM, { x: MX, y: P + 0.5, z: TZ1 - 0.125 });
    k.box(0.25, 0.5, TZ1 - TZ0, WALL, { x: MX + MW / 2 - 0.125, y: P, z: (TZ0 + TZ1) / 2 });
    k.box(P + 0.5, P + 0.5, 0.1, WALL, { x: MX, y: 0, z: TZ1 + 0.06 }).scale.set(MW / (P + 0.5), 1, 1);
    for (let i = 0; i < 6; i++) {
      const x = MX - 5.5 + i * 2.2;
      k.box(0.7, 0.18, 0.22, C.wood, { x, y: P + 0.56, z: TZ1 - 0.125 });
      for (let j = 0; j < 3; j++) k.sphere(0.1, [C.cornellRed, C.treeGold, C.white][(i + j) % 3], { x: x - 0.22 + j * 0.22, y: P + 0.8, z: TZ1 - 0.125, seg: 6 });
    }
    const UMB = [C.tree, C.treeAutumn];
    [[-6.2, 3.3], [-3.6, 3.4], [-1.0, 3.3], [1.6, 3.4]].forEach(([x, z], i) => {
      k.cyl(0.32, 0.32, 0.05, C.white, { x, y: P + 0.48, z, seg: 10 });
      k.cyl(0.04, 0.04, 0.48, C.black, { x, y: P + 0.05, z, seg: 5 });
      k.cyl(0.025, 0.025, 1.5, C.white, { x, y: P + 0.5, z, seg: 5 });
      k.cone(0.85, 0.35, UMB[i % 2], { x, y: P + 1.75, z, seg: 8 });
      person(x - 0.45, P + 0.1, z, i, { sit: true, ry: Math.PI / 2 });
      person(x + 0.45, P + 0.1, z, i + 3, { sit: true, ry: -Math.PI / 2 });
    });

    // ivy climbing the stone beside the terrace, as in the old postcards
    for (const [x, y, w, h] of [[4.6, P, 0.9, 3.2], [4.75, P + 2.6, 0.6, 1.6], [-8.05, P, 0.7, 2.4]])
      k.box(w, h, 0.12, C.treeDark, { x, y, z: FZ + 0.08, shadow: false });
    k.box(0.12, 2.8, 1.4, C.treeDark, { x: EX - EW / 2 - 0.06, y: P, z: 1.6, shadow: false });

    // ---- the lawn: a path across the slope, one straight down, lamps and strollers
    const pathY = 8.4;
    k.box(23.9, 0.06, 1.0, C.path, { y: lawnY(pathY) + 0.01, z: pathY, rx: SLOPE });
    k.box(1.0, 0.06, 6.9, C.path, { x: -10.6, y: lawnY(7.95) + 0.02, z: 7.95, rx: SLOPE });
    for (let i = 0; i < 4; i++) k.box(1.2, 0.12, 0.3, C.stone, { x: -10.6, y: P - 0.12 * (i + 1), z: TZ1 + 0.15 + i * 0.3 });
    [-6, 0, 6].forEach((x) => lamp(x, lawnY(pathY - 0.75), pathY - 0.75));
    bench(-3, lawnY(pathY - 0.85), pathY - 0.85, Math.PI);
    bench(3, lawnY(pathY - 0.85), pathY - 0.85, Math.PI);
    person(3.2, lawnY(pathY - 0.95) + 0.1, pathY - 0.95, 2, { sit: true });
    const walkers = [0, 1, 2, 3].map((i) => ({ g: person(0, lawnY(pathY), pathY + (i % 2 ? 0.2 : -0.2), i + 4), x0: -7 + i * 4.5, sp: 0.18 + i * 0.05, dir: i % 2 ? -1 : 1 }));
    k.tick((t) => walkers.forEach((w) => {
      const x = ((w.x0 + 11 + w.dir * t * w.sp * 3) % 22 + 22) % 22 - 11;
      w.g.position.x = x; w.g.rotation.y = w.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
    }));
    // picnic blanket with two students, tipped to the slope
    k.box(1.3, 0.03, 0.9, C.cream, { x: -4, y: lawnY(10.4) + 0.02, z: 10.4, rx: SLOPE, ry: 0.3 });
    person(-4.3, lawnY(10.3) + 0.05, 10.3, 0, { sit: true, ry: Math.PI });
    person(-3.6, lawnY(10.5) + 0.05, 10.5, 6, { sit: true, ry: Math.PI + 0.4 });
    // trees on the slope
    k.tree(9.6, 8.8, { s: 1.15, kind: 'pine', color: C.treeDark, y: lawnY(8.8) - 0.1 });
    k.tree(7.0, 9.7, { s: 0.85, color: C.tree, y: lawnY(9.7) - 0.1 });
    k.tree(-7.6, 9.8, { s: 1.0, color: C.tree, y: lawnY(9.8) - 0.1 });
    k.tree(0.8, 10.0, { s: 0.7, color: C.treeGold, y: lawnY(10.0) - 0.1 });
    k.tree(10.2, 3.2, { s: 0.9, color: C.tree, y: P - 0.05 });

    // ---- Ho Plaza: lamps, benches, students heading in, trees
    [[1, -10.4], [10.6, -10.6], [-1.4, -6.2]].forEach(([x, z]) => lamp(x, P, z));
    bench(4, P, -10.8);
    bench(-2.6, P, -8.5, Math.PI / 2);
    [[6.6, -10.2, 0], [8.4, -10.6, 1], [5.2, -9.0, 2], [3.2, -8.4, 5], [9.6, -8.4, 3], [-2.5, -9.2, 6]].forEach(([x, z, i]) =>
      person(x, P + 0.04, z, i, { ry: Math.atan2(EX - x, BZ - z) }));
    person(4.1, P + 0.1, -10.8, 4, { sit: true, ry: Math.PI });
    k.tree(-7.5, -8.5, { s: 1.2, y: P });
    k.tree(-10, -4.8, { s: 0.9, color: C.treeDark, y: P });
    k.tree(-4.6, -10.2, { s: 0.8, color: C.treeAutumn, y: P });
    k.tree(10.4, -6.6, { s: 0.75, y: P });
  },
};

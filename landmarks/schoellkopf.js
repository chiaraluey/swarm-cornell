// Schoellkopf Field: the turf, the Crescent, Schoellkopf Memorial Hall and the scoreboard.
// Diorama layout: the field runs along z, the 1924 Crescent curves along the -x side,
// Memorial Hall sits behind the +z end zone, the scoreboard behind the -z end zone.
export default {
  credit: 'built by agent 11',
  build(k) {
    const { C, THREE } = k;
    k.ground(C.grass);
    let seed = 11;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

    // ---------- Field: 120 yd x 53.3 yd ----------
    const FX = 2.8, FL = 17, YD = FL / 120, FW = 53.3 * YD, LINE = 0.045;
    const fieldTop = 0.08;
    k.box(FW + 1.8, 0.06, FL + 1.4, C.grassDark, { x: FX, shadow: false });
    k.box(FW, fieldTop, FL, C.turf, { x: FX });
    for (const s of [-1, 1]) k.box(FW, fieldTop + 0.01, 10 * YD, C.cornellRed, { x: FX, z: s * (FL / 2 - 5 * YD) });
    const lineY = fieldTop + 0.012;
    for (const s of [-1, 1]) {
      k.box(LINE, 0.01, FL + LINE, C.white, { x: FX + s * FW / 2, y: lineY - 0.01, shadow: false });
      k.box(FW, 0.01, LINE, C.white, { x: FX, z: s * FL / 2, y: lineY - 0.01, shadow: false });
    }
    for (let yd = 0; yd <= 100; yd += 5) {
      const z = -50 * YD + yd * YD;
      k.box(FW, 0.01, yd % 50 === 0 ? LINE * 1.6 : LINE, C.white, { x: FX, z, y: lineY - 0.01, shadow: false });
      if (yd % 10 === 0 && yd > 0 && yd < 100) {
        // tiny "number" ticks near the sidelines (no text)
        for (const s of [-1, 1]) k.box(0.22, 0.01, 0.1, C.white, { x: FX + s * (FW / 2 - 1.1), z, y: lineY - 0.01, shadow: false });
      }
    }
    // hash marks, one instanced mesh
    const hashes = [];
    for (let yd = 1; yd < 100; yd++) if (yd % 5) for (const sx of [-1, 1]) hashes.push([FX + sx * 0.42, -50 * YD + yd * YD]);
    const hm = new THREE.InstancedMesh(new THREE.BoxGeometry(0.14, 0.01, 0.025), k.mat(C.white), hashes.length);
    const mtx = new THREE.Matrix4();
    hashes.forEach(([x, z], i) => hm.setMatrixAt(i, mtx.makeTranslation(x, lineY - 0.005, z)));
    hm.userData.noShadow = true;
    k.place(hm);
    // Midfield C, outlined in white, opening toward the camera side.
    const ring = (r0, r1, gap, color, y) => {
      const g = new THREE.RingGeometry(r0, r1, 28, 1, gap, Math.PI * 2 - 2 * gap);
      const m = new THREE.Mesh(g, k.mat(color, { side: THREE.DoubleSide }));
      m.userData.noShadow = true;
      return k.place(m, { x: FX, y, rx: -Math.PI / 2 });
    };
    ring(0.48, 1.08, 0.78, C.white, lineY + 0.004);
    ring(0.54, 1.02, 0.86, C.cornellRed, lineY + 0.008);

    // Goalposts (single gooseneck, behind each end line).
    for (const s of [-1, 1]) {
      const zl = s * FL / 2, gold = C.gold;
      k.cyl(0.07, 0.07, 0.5, C.cornellRed, { x: FX, z: zl + s * 0.35 });
      k.cyl(0.035, 0.035, 1.0, gold, { x: FX, z: zl + s * 0.35 });
      k.box(0.06, 0.06, 0.38, gold, { x: FX, y: 0.97, z: zl + s * 0.17 });
      k.box(1.05, 0.06, 0.06, gold, { x: FX, y: 0.97, z: zl });
      for (const t of [-1, 1]) k.cyl(0.025, 0.025, 1.6, gold, { x: FX + t * 0.5, y: 1.0, z: zl });
    }

    // Players lined up at the 40, plus a referee.
    const scrim = -10 * YD;
    const player = (x, z, body, helmet) => {
      k.cyl(0.055, 0.07, 0.2, body, { x, z, y: fieldTop });
      k.sphere(0.055, helmet, { x, z, y: fieldTop + 0.25, seg: 8 });
    };
    const off = [[0, -0.12], [-0.16, -0.12], [0.16, -0.12], [-0.32, -0.12], [0.32, -0.12], [0.5, -0.14],
      [0, -0.3], [0, -0.6], [-2.6, -0.14], [2.9, -0.14], [-2.2, -0.35]];
    const def = [[-0.08, 0.14], [0.08, 0.14], [-0.3, 0.14], [0.3, 0.14], [-0.15, 0.55], [0.2, 0.6], [0.6, 0.45],
      [-2.6, 0.45], [2.9, 0.5], [-0.7, 1.4], [0.9, 1.5]];
    for (const [dx, dz] of off) player(FX + dx, scrim + dz, C.cornellRed, C.white);
    for (const [dx, dz] of def) player(FX + dx, scrim + dz, C.white, C.slate);
    player(FX + 0.15, scrim - 1.1, C.black, C.white);
    // the football: a lazy spiral from the quarterback to the far receiver
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), k.mat(C.wood));
    ball.scale.set(1, 1, 1.7);
    k.place(ball, { x: FX, y: 0.4, z: scrim - 0.6 });
    const b0 = new THREE.Vector3(FX, 0.4, scrim - 0.6), b1 = new THREE.Vector3(FX + 2.9, 0.35, scrim + 3.2);
    k.tick((t) => {
      const u = (t % 4) / 3;
      if (u > 1) { ball.position.copy(b0); return; }
      ball.position.lerpVectors(b0, b1, u);
      ball.position.y += Math.sin(u * Math.PI) * 1.6;
      ball.lookAt(b1.x, b0.y + Math.cos(u * Math.PI) * 1.6, b1.z);
    });
    player(FX + 2.9, scrim + 3.35, C.cornellRed, C.white);
    // Sideline team benches (west side) with a few players.
    for (const s of [-1, 1]) {
      const bx = FX + FW / 2 + 0.55;
      k.box(0.2, 0.12, 2.2, C.white, { x: bx + 0.2, z: s * 1.6 });
      for (let i = 0; i < 5; i++) player(bx - 0.05, s * 1.6 + (i - 2) * 0.42 + rnd() * 0.1, s < 0 ? C.cornellRed : C.white, s < 0 ? C.white : C.slate);
    }

    // ---------- The Crescent ----------
    const CX = 30, R0 = 32.4, ROWS = 9, RD = 0.8, RH = 0.55, WALL = 0.6;
    const ROUT = R0 + ROWS * RD, TH = Math.asin(11.2 / ROUT), PHI0 = -Math.PI / 2 - TH;
    const TOP = WALL + ROWS * RH;
    const concrete = k.mat(C.concrete, { side: THREE.DoubleSide });
    const V = (x, y) => new THREE.Vector2(x, y);
    const prof = [V(R0, 0), V(R0, WALL)];
    for (let i = 0; i < ROWS; i++) prof.push(V(R0 + i * RD, WALL + (i + 1) * RH), V(R0 + (i + 1) * RD, WALL + (i + 1) * RH));
    prof.push(V(ROUT, 0));
    const lathe = (pts, color, segs = 40, th = TH) => {
      const m = new THREE.Mesh(new THREE.LatheGeometry(pts, segs, -Math.PI / 2 - th, 2 * th), typeof color === 'number' ? k.mat(color, { side: THREE.DoubleSide }) : color);
      return k.place(m, { x: CX });
    };
    lathe(prof, concrete);
    // end caps
    const capShape = new THREE.Shape(prof);
    for (const phi of [PHI0, PHI0 + 2 * TH]) {
      const m = new THREE.Mesh(new THREE.ShapeGeometry(capShape), concrete);
      k.place(m, { x: CX, ry: phi - Math.PI / 2 });
    }
    // red padded front wall
    lathe([V(R0 - 0.03, 0.08), V(R0 - 0.03, WALL - 0.05)], C.cornellRed, 40, TH * 0.985);
    // aluminum benches on each tread
    const bench = 0xd9d6cf;
    for (let i = 0; i < ROWS; i++) {
      const r = R0 + i * RD + 0.22, y = WALL + (i + 1) * RH;
      const th = Math.asin(Math.min(0.99, (11.2 - 0.3) / (r + 0.3))) * 0.995;
      lathe([V(r, y), V(r + 0.28, y), V(r + 0.28, y + 0.1), V(r, y + 0.1), V(r, y)], bench, 40, Math.min(th, TH * 0.99));
    }
    // top coping
    lathe([V(ROUT - 0.35, TOP), V(ROUT + 0.08, TOP), V(ROUT + 0.08, TOP + 0.3), V(ROUT - 0.35, TOP + 0.3), V(ROUT - 0.35, TOP)], C.stone, 40, TH * 0.998);
    // a point on the stand: radius r, angle fraction f in [-1, 1]
    // aisles (stone stair treads) — local +x is radially outward toward the back
    const aisleF = [-0.72, -0.36, 0, 0.36, 0.72];
    const sp = (f) => { const g = k.sub({ x: CX }); g.rotation.y = f * TH; return g; };
    for (const f of aisleF) {
      const g = sp(f);
      for (let i = 0; i < ROWS; i++) {
        k.box(RD + 0.02, 0.04, 0.32, C.stone, { parent: g, x: -(R0 + i * RD + RD / 2), y: WALL + (i + 1) * RH, shadow: false });
        k.box(0.06, RH * 0.5, 0.32, C.stone, { parent: g, x: -(R0 + i * RD + 0.03), y: WALL + i * RH + RH * 0.5, shadow: false });
      }
    }
    // back wall: pilasters and arched openings
    const NP = 10;
    for (let j = 0; j <= NP; j++) {
      const f = -0.97 + 1.94 * j / NP, g = sp(f);
      k.box(0.3, TOP + 0.2, 0.36, C.stone, { parent: g, x: -(ROUT + 0.1) });
      if (j < NP) {
        const g2 = sp(-0.97 + 1.94 * (j + 0.5) / NP);
        k.box(0.06, 1.3, 0.9, C.granite, { parent: g2, x: -(ROUT + 0.02), y: 0 });
        k.cyl(0.45, 0.45, 0.06, C.granite, { parent: g2, x: -(ROUT + 0.05), y: 1.3, rz: Math.PI / 2, seg: 12 });
      }
    }
    // crowd on the benches, doing a slow wave
    const crowd = [];
    const shirt = [C.cornellRed, C.cornellRed, C.cornellRed, C.white, C.white, C.stone, C.slate, C.cream];
    const skin = [0xe0bfa0, 0xc89a78, 0x9a6e50, 0xedd2b6];
    for (let n = 0; n < 120; n++) {
      const i = 1 + Math.floor(rnd() * (ROWS - 1));
      const r = R0 + i * RD + 0.36;
      const fmax = Math.min(0.96, Math.asin(Math.min(0.99, 10.6 / r)) / TH);
      let f = (rnd() * 2 - 1) * fmax;
      if (aisleF.some((a) => Math.abs(a - f) < 0.05)) f += 0.1;
      const g = sp(f), y = WALL + (i + 1) * RH + 0.1;
      const p = k.sub({ parent: g, x: -r, y });
      k.box(0.18, 0.22, 0.2, shirt[Math.floor(rnd() * shirt.length)], { parent: p });
      k.sphere(0.075, skin[Math.floor(rnd() * skin.length)], { parent: p, y: 0.3, seg: 8 });
      crowd.push([p, y, f]);
    }
    k.tick((t) => {
      for (const [p, y, f] of crowd) {
        const w = Math.sin(t * 0.9 - f * 6);
        p.position.y = y + Math.max(0, w - 0.75) * 0.5;
      }
    });

    // ---------- Schoellkopf Memorial Hall (north end) ----------
    const HZ = 10.55, HX = FX + 0.2, HW = 7, HD = 1.7, HH = 2.8;
    k.box(HW, HH, HD, C.stone, { x: HX, z: HZ });
    k.roof(HW - 1.6, HD + 0.2, 1.1, C.slate, { x: HX, y: HH, z: HZ });
    k.windows({ x: HX, z: HZ, w: HW, d: HD, face: 'back', rows: 2, cols: 8, ww: 0.32, wh: 0.55, gapY: 1.05, y0: 0.5 });
    k.windows({ x: HX, z: HZ, w: HW, d: HD, face: 'front', rows: 2, cols: 8, ww: 0.32, wh: 0.55, gapY: 1.05, y0: 0.5 });
    for (const s of [-1, 1]) {
      // stepped stone gable ends with battlements
      const ex = HX + s * (HW / 2 - 0.5);
      k.box(1.0, HH + 1.1, HD + 0.25, C.stone, { x: ex, z: HZ });
      for (let c = 0; c < 3; c++) k.box(0.22, 0.25, HD + 0.25, C.stone, { x: ex - 0.38 + c * 0.38, y: HH + 1.1, z: HZ });
      k.windows({ x: ex, z: HZ, w: 1.0, d: HD + 0.25, face: 'back', rows: 1, cols: 1, ww: 0.4, wh: 1.4, y0: 0.9 });
    }
    // 2006 glass wing on the Crescent side
    k.box(1.6, 2.4, HD - 0.1, C.glass, { x: HX - HW / 2 - 0.8, z: HZ + 0.05 });
    k.box(1.7, 0.12, HD, C.concrete, { x: HX - HW / 2 - 0.8, y: 2.4, z: HZ + 0.05 });

    // ---------- Scoreboard (south end) ----------
    const SZ = -10.7;
    for (const s of [-1, 1]) k.box(0.3, 3.2, 0.3, C.granite, { x: FX + s * 1.9, z: SZ });
    k.box(5.6, 2.5, 0.4, C.granite, { x: FX, y: 3.0, z: SZ });
    k.box(5.3, 2.2, 0.04, C.black, { x: FX, y: 3.15, z: SZ + 0.2, shadow: false });
    k.box(5.8, 0.35, 0.5, C.cornellRed, { x: FX, y: 5.5, z: SZ });
    k.box(3.4, 1.6, 0.05, C.window, { x: FX - 0.7, y: 3.4, z: SZ + 0.24, shadow: false });
    for (let r = 0; r < 3; r++) k.box(1.0, 0.36, 0.05, 0x3b4650, { x: FX + 1.85, y: 3.4 + r * 0.56, z: SZ + 0.24, shadow: false });
    k.box(0.4, 0.14, 0.06, C.cornellRed, { x: FX + 1.85, y: 5.0, z: SZ + 0.25, shadow: false });

    // ---------- West side: low bleachers, lamps ----------
    const BX = 8.4;
    for (let i = 0; i < 4; i++) {
      k.box(0.6, 0.25 + i * 0.3, 8, C.stone, { x: BX + i * 0.6, z: 0 });
      k.box(0.3, 0.06, 8, bench, { x: BX + i * 0.6 + 0.05, y: 0.25 + i * 0.3, z: 0 });
    }
    for (let n = 0; n < 12; n++) {
      const i = Math.floor(rnd() * 4), z = -3.7 + rnd() * 7.4, x = BX + i * 0.6 + 0.05, y = 0.31 + i * 0.3;
      k.box(0.18, 0.22, 0.2, shirt[Math.floor(rnd() * shirt.length)], { x, y, z });
      k.sphere(0.075, skin[Math.floor(rnd() * skin.length)], { x, y: y + 0.3, z, seg: 8 });
    }
    k.box(0.6, 0.02, 21, C.path, { x: 7.95, z: 0, shadow: false });
    for (const z of [-8, -5, 5, 8]) {
      k.cyl(0.04, 0.05, 1.1, C.black, { x: 7.95, z });
      k.sphere(0.1, C.cream, { x: 7.95, y: 1.15, z, seg: 8 });
    }

    // ---------- Light towers ----------
    for (const [x, z] of [[10.7, -6.6], [10.7, 6.6], [-10.6, -4.5], [-10.6, 4.5]]) {
      k.cyl(0.1, 0.16, 9.5, C.granite, { x, z, seg: 8 });
      const head = k.sub({ x, y: 9.5, z });
      head.lookAt(FX, 9.5, 0);
      k.box(1.5, 0.9, 0.18, C.stone, { parent: head });
      for (let a = 0; a < 2; a++) for (let b = 0; b < 3; b++) k.box(0.36, 0.3, 0.05, C.cream, { parent: head, x: -0.48 + b * 0.48, y: 0.12 + a * 0.4, z: 0.1, shadow: false });
    }

    // ---------- Flags ----------
    const flags = [];
    for (const [x, z] of [[FX - 3.6, SZ], [FX + 3.6, SZ]]) {
      k.cyl(0.035, 0.04, 6.4, C.white, { x, z });
      const g = new THREE.PlaneGeometry(1.0, 0.62, 8, 1);
      g.translate(0.5, 0, 0);
      const m = new THREE.Mesh(g, k.mat(C.cornellRed, { side: THREE.DoubleSide }));
      k.place(m, { x, y: 6.0, z });
      flags.push(m);
    }
    k.tick((t) => {
      for (const [n, m] of flags.entries()) {
        const p = m.geometry.attributes.position;
        for (let i = 0; i < p.count; i++) {
          const u = p.getX(i);
          p.setZ(i, Math.sin(u * 5 - t * 3 + n) * 0.09 * u);
        }
        p.needsUpdate = true;
        m.rotation.y = 0.5 + Math.sin(t * 0.7 + n) * 0.15;
      }
    });

    // ---------- Trees (Cascadilla gorge side and corners) ----------
    for (const [x, z, s, kind] of [[-2.4, -10.2, 0.75], [8.8, -10.05, 0.8], [10.6, -10.7, 0.6, 'pine'],
      [9.4, 10.1, 0.8], [-10.5, 10.6, 0.7, 'pine'], [-10.5, -10.6, 0.7, 'pine'], [-4, -10.5, 0.6]]) {
      k.tree(x, z, { s, kind, color: kind ? C.treeDark : C.tree });
    }
  },
};

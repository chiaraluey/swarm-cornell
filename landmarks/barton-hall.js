// Barton Hall: the 1915 New York State Drill Hall. Grey limestone walls, a crenellated
// armory head house with its big corner tower, and the long clerestory roof over the drill floor.
export default {
  credit: 'built by agent 10',
  build(k) {
    const { C, THREE } = k;
    const STONE = 0x9c968c, STONE2 = 0x8f897f, ROOF = 0x6b6862, TRIM = C.limestone;
    const X0 = -6.6, X1 = 9.6, L = X1 - X0, CX = (X0 + X1) / 2, HZ = 5.5, WALL = 3.2;

    // Merge many small boxes into one mesh per colour to stay light.
    const parts = new Map();
    const put = (color, g) => { if (!parts.has(color)) parts.set(color, []); parts.get(color).push(g); };
    const B = (color, w, h, d, x, y, z) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y + h / 2, z); put(color, g); };
    const CYL = (color, r, len, x, y, z, axis, seg = 10) => {
      const g = new THREE.CylinderGeometry(r, r, len, seg);
      if (axis === 'z') g.rotateX(Math.PI / 2); if (axis === 'x') g.rotateZ(Math.PI / 2);
      g.translate(x, y, z); put(color, g);
    };
    const flush = () => {
      for (const [color, gs] of parts) {
        const pos = [], nor = [];
        for (const g0 of gs) { const g = g0.index ? g0.toNonIndexed() : g0; pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); }
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
        g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
        k.place(new THREE.Mesh(g, k.mat(color)));
      }
    };
    // A face of a wall: n = 'z' or 'x' (normal axis), at = plane coord, s = +1/-1 outward.
    const onFace = (f, color, along, y, w, h, out, dep) =>
      f.n === 'z' ? B(color, w, h, dep, along, y, f.at + f.s * out) : B(color, dep, h, w, f.at + f.s * out, y, along);
    const archWin = (f, along, y, w, h, trim = TRIM) => {
      onFace(f, trim, along, y - 0.08, w + 0.2, h + 0.08, 0.03, 0.08);
      onFace(f, C.window, along, y, w, h, 0.06, 0.1);
      const c = f.n === 'z' ? [along, y + h, f.at + f.s * 0.04] : [f.at + f.s * 0.04, y + h, along];
      CYL(trim, w / 2 + 0.1, 0.08, c[0], c[1], c[2], f.n);
      const c2 = f.n === 'z' ? [along, y + h, f.at + f.s * 0.07] : [f.at + f.s * 0.07, y + h, along];
      CYL(C.window, w / 2, 0.1, c2[0], c2[1], c2[2], f.n);
    };
    const slit = (f, along, y, w, h) => { onFace(f, TRIM, along, y - 0.06, w + 0.12, h + 0.12, 0.03, 0.06); onFace(f, C.window, along, y, w, h, 0.05, 0.08); };
    // Crenellated parapet along a rectangle top.
    const crenel = (x, z, w, d, y, color = STONE, mw = 0.32, mh = 0.32) => {
      B(color, w, 0.22, d, x, y, z);
      B(TRIM, w + 0.06, 0.06, d + 0.06, x, y + 0.22, z);
      const n = (len) => Math.max(2, Math.round(len / (mw * 2)));
      for (const [len, alongX] of [[w, true], [d, false]]) {
        const c = n(len), step = (len - mw) / (c - 1);
        for (let i = 0; i < c; i++) {
          const u = -len / 2 + mw / 2 + i * step;
          if (alongX) for (const sz of [-1, 1]) B(color, mw, mh, 0.2, x + u, y + 0.28, z + sz * (d / 2 - 0.1));
          else for (const sx of [-1, 1]) B(color, 0.2, mh, mw, x + sx * (w / 2 - 0.1), y + 0.28, z + u);
        }
      }
    };

    // ---------- drill shed ----------
    B(STONE, L, WALL, HZ * 2, CX, 0, 0);
    B(STONE2, L + 0.1, 0.35, HZ * 2 + 0.1, CX, 0, 0); // water table / plinth
    const BAYS = 9, bay = L / BAYS;
    for (const s of [1, -1]) {
      const f = { n: 'z', at: s * HZ, s };
      for (let i = 0; i <= BAYS; i++) {
        const x = X0 + i * bay;
        // buttress pier rising into a small crenellated turret
        B(STONE2, 0.55, WALL + 0.7, 0.4, x, 0, s * (HZ + 0.15));
        B(TRIM, 0.62, 0.06, 0.48, x, WALL + 0.7, s * (HZ + 0.15));
        for (const dx of [-0.17, 0.17]) B(STONE2, 0.18, 0.22, 0.4, x + dx, WALL + 0.76, s * (HZ + 0.15));
        if (i === BAYS) break;
        const xm = x + bay / 2;
        for (const dx of [-0.42, 0.42]) archWin(f, xm + dx, 1.85, 0.42, 0.75);
        for (const dx of [-0.42, 0.42]) slit(f, xm + dx, 0.6, 0.16, 0.6);
      }
      // parapet with merlons along the wall top
      B(STONE, L, 0.28, 0.25, CX, WALL, s * (HZ - 0.1));
      for (let x = X0 + 0.45; x < X1 - 0.2; x += 0.6) B(STONE, 0.3, 0.25, 0.25, x, WALL + 0.28, s * (HZ - 0.1));
      B(TRIM, L, 0.07, 0.3, CX, WALL - 0.07, s * (HZ - 0.05));
    }
    // east end wall windows + crenellated corner turrets
    const fe = { n: 'x', at: X1, s: 1 };
    for (const z of [-3.6, -1.2, 1.2, 3.6]) archWin(fe, z, 1.6, 0.55, 0.95);
    for (const z of [-HZ, HZ]) { B(STONE2, 1.1, WALL + 1.2, 1.1, X1 - 0.3, 0, z); crenel(X1 - 0.3, z, 1.15, 1.15, WALL + 1.2, STONE2, 0.22, 0.26); }
    B(TRIM, 0.12, 0.25, 9.2, X1 + 0.02, WALL - 0.1, 0);

    // roof profile in (z, y), extruded along x
    const prof = [[-5.75, 3.15], [5.75, 3.15], [5.75, 3.35], [3.3, 5.0], [3.3, 6.0], [3.6, 6.0], [0, 7.7], [-3.6, 6.0], [-3.3, 6.0], [-3.3, 5.0], [-5.75, 3.35]];
    const s = new THREE.Shape(); prof.forEach(([u, v], i) => (i ? s.lineTo(u, v) : s.moveTo(u, v)));
    const rg = new THREE.ExtrudeGeometry(s, { depth: L, bevelEnabled: false });
    rg.translate(0, 0, -L / 2); rg.rotateY(-Math.PI / 2);
    k.place(new THREE.Mesh(rg, k.mat(ROOF)), { x: CX });
    // clerestory ribbon of glass along both sides, with mullions and a pale sill
    for (const sz of [1, -1]) {
      B(C.glass, L - 0.5, 0.85, 0.06, CX, 5.08, sz * 3.33);
      for (let x = X0 + 0.5; x <= X1 - 0.4; x += 0.6) B(C.window, 0.05, 0.85, 0.08, x, 5.08, sz * 3.34);
      B(C.white, L - 0.3, 0.07, 0.14, CX, 5.0, sz * 3.36);
    }
    // the great glazed east gable, inset from the roof profile
    const gTop = (z) => { const a = Math.abs(z); return a < 3.0 ? 7.25 - a * (1.45 / 3.0) : 5.8 - (a - 3.0) * (1.6 / 2.0); };
    const gs = new THREE.Shape(); gs.moveTo(-5.0, 3.45); gs.lineTo(5.0, 3.45);
    for (let z = 5.0; z >= -5.0; z -= 0.25) gs.lineTo(z, gTop(z));
    const gg = new THREE.ExtrudeGeometry(gs, { depth: 0.06, bevelEnabled: false }); gg.rotateY(Math.PI / 2);
    k.place(new THREE.Mesh(gg, k.mat(C.glass)), { x: X1 + 0.01, shadow: false });
    for (let z = -4.5; z <= 4.51; z += 0.75) { const h = gTop(z) - 3.45; B(C.window, 0.06, h, 0.05, X1 + 0.07, 3.45, z); }
    for (const y of [4.3, 5.2, 6.2]) {
      let a = 0; while (a < 5 && gTop(a) > y + 0.05) a += 0.05;
      B(C.window, 0.06, 0.05, a * 2, X1 + 0.08, y, 0);
    }
    B(C.white, 0.1, 0.08, 10.2, X1 + 0.05, 3.38, 0);

    // ---------- armory head house (west) ----------
    const HX = -8.85, HW = 4.5, HD = 10.4, HH = 6.2;
    B(STONE, HW, HH, HD, HX, 0, 0);
    B(STONE2, HW + 0.1, 0.35, HD + 0.1, HX, 0, 0);
    crenel(HX, 0, HW + 0.1, HD + 0.1, HH);
    for (const s of [1, -1]) {
      const f = { n: 'z', at: s * HD / 2, s };
      for (const x of [-10.2, -8.6, -7.3]) { if (s > 0 && x < -9) continue; archWin(f, x, 3.6, 0.38, 0.7); slit(f, x, 2.0, 0.3, 0.9); slit(f, x, 0.6, 0.3, 0.8); }
    }
    const fw = { n: 'x', at: HX - HW / 2, s: -1 };
    for (const z of [-3.6, -2.2, -0.8, 0.6]) { archWin(fw, z, 3.6, 0.38, 0.75); slit(fw, z, 2.0, 0.3, 0.9); }
    archWin(fw, -2.9, 0.0, 0.9, 1.2, STONE2); // west doorway
    // the big corner tower (front-west)
    const TX = -9.45, TZ = 3.75, TW = 3.3, TH = 10.4;
    B(STONE, TW, TH, TW, TX, 0, TZ);
    B(STONE2, TW + 0.1, 0.4, TW + 0.1, TX, 0, TZ);
    crenel(TX, TZ, TW + 0.12, TW + 0.12, TH, STONE, 0.3, 0.36);
    B(STONE, 0.9, 1.0, 0.9, TX - TW / 2 + 0.45, TH, TZ + TW / 2 - 0.45); // stair turret
    crenel(TX - TW / 2 + 0.45, TZ + TW / 2 - 0.45, 0.95, 0.95, TH + 1.0, STONE, 0.2, 0.22);
    for (const [y0, rows] of [[1.2, 0], [3.2, 1], [5.0, 2], [6.8, 3]]) {
      const ft = { n: 'z', at: TZ + TW / 2, s: 1 }, fx = { n: 'x', at: TX - TW / 2, s: -1 };
      for (const u of [-0.75, 0, 0.75]) {
        if (rows === 3) { archWin(ft, TX + u, y0, 0.3, 1.0); archWin(fx, TZ + u, y0, 0.3, 1.0); }
        else { slit(ft, TX + u, y0, 0.3, 1.0); slit(fx, TZ + u, y0, 0.3, 1.0); }
      }
    }
    for (const y of [2.9, 8.6]) { B(TRIM, TW + 0.08, 0.08, TW + 0.08, TX, y, TZ); }
    archWin({ n: 'z', at: TZ + TW / 2, s: 1 }, TX + 0.0, 0.0, 0.8, 0.9, STONE2); // tower door

    flush();
  },
};

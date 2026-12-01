// Sage Chapel (1875, Charles Babcock): red brick Victorian Gothic chapel on Ho Plaza,
// with stone bands, buttresses, lancet stained glass, banded slate roof, the 1898 east apse,
// the 1903 north transept, the 1940 west wing and a small belfry tower with a spire.
export default {
  credit: 'built by agent 8',
  build(k) {
    const { C, THREE } = k;
    const STONE = C.sandstone, TRIM = C.limestone, BRICK = C.brick;
    const SLATE_A = 0x7a6f78, SLATE_B = 0x56606a, RIDGE = 0x4a5058;
    const GLASS = [0x56688a, 0x7d5560, 0x5f7a72, 0x8a7550];
    let gi = 0;
    const nextGlass = () => GLASS[gi++ % GLASS.length];

    // pointed-arch (lancet) panel, extruded toward local +z
    const geo = new Map();
    const lancetGeo = (w, h, d) => {
      const key = `${w},${h},${d}`;
      if (!geo.has(key)) {
        const s = new THREE.Shape(), hs = h - w * 0.9;
        s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, hs);
        s.quadraticCurveTo(w / 2, hs + w * 0.6, 0, h);
        s.quadraticCurveTo(-w / 2, hs + w * 0.6, -w / 2, hs); s.closePath();
        geo.set(key, new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 4 }));
      }
      return geo.get(key);
    };
    const panel = (w, h, d, color, o) => {
      const m = new THREE.Mesh(lancetGeo(w, h, d), k.mat(color));
      return k.place(m, o);
    };
    // stained-glass lancet with a stone surround and a mullion
    const lancet = (o, w = 0.55, h = 1.9, glass = nextGlass()) => {
      panel(w + 0.22, h + 0.16, 0.08, TRIM, { ...o, y: o.y - 0.08 });
      panel(w, h, 0.12, glass, { ...o, shadow: false });
    };
    const oculus = (r, o) => {
      k.cyl(r + 0.12, r + 0.12, 0.08, TRIM, { ...o, rx: Math.PI / 2, seg: 12 });
      k.cyl(r, r, 0.12, nextGlass(), { ...o, rx: Math.PI / 2, seg: 12, shadow: false });
    };
    const sbox = (w, h, d, color, o) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), k.mat(color));
      return k.place(m, o);
    };

    // A gabled brick wing in local coords (ridge along x), placed with a sub group.
    const wing = (o) => {
      const { len, span, wallH, roofH, gables = [-1, 1], bands = [1.6] } = o;
      const p = k.sub({ x: o.x, z: o.z, ry: o.ry || 0 });
      const ds = span + 0.6;
      k.box(len, wallH, span, BRICK, { parent: p });
      k.box(len + 0.12, 0.45, span + 0.12, STONE, { parent: p });
      for (const by of bands) k.box(len + 0.08, 0.16, span + 0.08, TRIM, { y: by, parent: p });
      k.box(len + 0.1, 0.2, span + 0.1, TRIM, { y: wallH - 0.2, parent: p });
      k.roof(len, ds, roofH, C.slate, { y: wallH, parent: p });
      const Ls = Math.hypot(roofH, ds / 2), th = Math.atan2(roofH, ds / 2);
      // patterned slate bands and ridge cresting
      for (const [f, c] of [[0.28, SLATE_A], [0.36, SLATE_B], [0.62, SLATE_A]]) for (const sg of [1, -1]) {
        sbox(len - 0.05, 0.04, Ls * 0.07, c, {
          x: 0, y: wallH + roofH * f + Math.cos(th) * 0.02, z: sg * (ds / 2 * (1 - f) + Math.sin(th) * 0.02),
          rx: sg * th, parent: p, shadow: false,
        });
      }
      sbox(len, 0.14, 0.14, RIDGE, { y: wallH + roofH, parent: p });
      // parapet gables with stone coping
      for (const e of gables) {
        const gx = e * (len / 2 - 0.08);
        k.roof(0.26, ds - 0.1, roofH + 0.1, BRICK, { x: gx, y: wallH, parent: p });
        for (const sg of [1, -1]) sbox(0.34, 0.1, Ls, TRIM, { x: gx, y: wallH + roofH / 2 + 0.1, z: sg * ds / 4, rx: sg * th, parent: p });
        k.cone(0.14, 0.5, TRIM, { x: gx, y: wallH + roofH + 0.05, parent: p, seg: 6 });
      }
      return p;
    };

    // ---- the chapel ----
    const NZ = -1.8, NS = 5.4, NH = 4.6, NL = 11;
    const FZ = NZ + NS / 2, BZ = NZ - NS / 2;
    const nave = wing({ x: 0, z: NZ, len: NL, span: NS, wallH: NH, roofH: 5.6 });
    // east apse (Memorial Antechapel), polygonal
    const AX = NL / 2, AR = 2.3, AH = 4.1, A0 = Math.PI / 8;
    k.cyl(AR, AR, AH, BRICK, { x: AX, z: NZ, seg: 8, ry: A0 });
    k.cyl(AR + 0.07, AR + 0.07, 0.45, STONE, { x: AX, z: NZ, seg: 8, ry: A0 });
    k.cyl(AR + 0.05, AR + 0.05, 0.16, TRIM, { x: AX, y: 1.6, z: NZ, seg: 8, ry: A0 });
    k.cyl(AR + 0.06, AR + 0.06, 0.2, TRIM, { x: AX, y: AH - 0.2, z: NZ, seg: 8, ry: A0 });
    k.cyl(0, AR + 0.3, 3.4, C.slate, { x: AX, y: AH, z: NZ, seg: 8, ry: A0 });
    k.cone(0.12, 0.5, TRIM, { x: AX + 0.2, y: AH + 3.3, z: NZ, seg: 6 });
    for (const ph of [Math.PI / 4, Math.PI / 2, (3 * Math.PI) / 4]) {
      const r = AR * Math.cos(Math.PI / 8);
      lancet({ x: AX + Math.sin(ph) * r, y: 1.85, z: NZ + Math.cos(ph) * r, ry: ph }, 0.5, 1.8);
    }
    // north transept (1903), facing Ho Plaza
    const TX = 2.0, TL = 2.8, TS = 3.4;
    wing({ x: TX, z: FZ + TL / 2 - 1.6, ry: Math.PI / 2, len: TL + 3.2, span: TS, wallH: 4.2, roofH: 4.0, gables: [-1] });
    const TF = FZ + TL;
    for (const dx of [-0.8, 0, 0.8]) lancet({ x: TX + dx, y: 1.0, z: TF }, 0.5, dx ? 1.9 : 2.3);
    oculus(0.42, { x: TX, y: 5.3, z: TF + 0.06 });
    for (const dx of [-1, 1]) {
      k.box(0.4, 3.4, 0.5, STONE, { x: TX + dx * 1.65, z: TF - 0.1 });
      k.pyramid(0.4, 0.5, 0.5, TRIM, { x: TX + dx * 1.65, y: 3.4, z: TF - 0.1 });
    }
    // west wing (1940), a cross-gable
    const WX = -NL / 2 - 1.4;
    wing({ x: WX, z: NZ, ry: Math.PI / 2, len: 6.6, span: 2.9, wallH: 3.9, roofH: 3.3, bands: [1.5] });
    lancet({ x: WX, y: 1.2, z: NZ + 3.3 }, 0.6, 1.8);
    lancet({ x: WX, y: 1.2, z: NZ - 3.3, ry: Math.PI }, 0.6, 1.8);
    lancet({ x: WX - 1.45, y: 1.1, z: NZ - 1.4, ry: -Math.PI / 2 }, 0.5, 1.6);
    lancet({ x: WX - 1.45, y: 1.1, z: NZ + 0.2, ry: -Math.PI / 2 }, 0.5, 1.6);
    oculus(0.35, { x: WX, y: 5.0, z: NZ + 3.36 });

    // side windows and buttresses
    const TOWX = -4.25;
    const front = [-2.55, -0.85, 4.45], back = [-4.4, -2.6, -0.8, 1.0, 2.8, 4.6];
    for (const x of front) lancet({ x, y: 1.85, z: FZ }, 0.55, 2.1);
    for (const x of back) lancet({ x, y: 1.85, z: BZ, ry: Math.PI }, 0.55, 2.1);
    const buttress = (x, z, sg) => {
      k.box(0.46, 2.0, 0.75, BRICK, { x, z: z + sg * 0.37 });
      k.box(0.54, 0.45, 0.82, STONE, { x, z: z + sg * 0.37 });
      k.box(0.5, 0.12, 0.79, TRIM, { x, y: 2.0, z: z + sg * 0.37 });
      k.box(0.4, 3.7, 0.45, BRICK, { x, z: z + sg * 0.22 });
      k.pyramid(0.44, 0.49, 0.4, TRIM, { x, y: 3.7, z: z + sg * 0.22 });
    };
    for (const x of [-1.7, 3.7, 5.3]) buttress(x, FZ, 1);
    for (const x of [-5.3, -3.5, -1.7, 0.1, 1.9, 3.7, 5.3]) buttress(x, BZ, -1);

    // belfry tower with a slate spire
    const TZ = FZ + 0.9, TW = 2.2, TH = 8.4;
    k.box(TW, TH, TW, BRICK, { x: TOWX, z: TZ });
    k.box(TW + 0.14, 0.5, TW + 0.14, STONE, { x: TOWX, z: TZ });
    for (const by of [1.6, NH - 0.2, 6.6]) k.box(TW + 0.08, 0.18, TW + 0.08, TRIM, { x: TOWX, y: by, z: TZ });
    for (const [dx, dz] of [[-1, 1], [1, 1], [-1, -1]]) {
      k.box(0.36, 6.4, 0.36, BRICK, { x: TOWX + dx * (TW / 2 + 0.05), z: TZ + dz * (TW / 2 + 0.05) });
      k.pyramid(0.38, 0.38, 0.4, TRIM, { x: TOWX + dx * (TW / 2 + 0.05), y: 6.4, z: TZ + dz * (TW / 2 + 0.05) });
    }
    // door with steps
    const DZ = TZ + TW / 2;
    panel(1.4, 2.5, 0.12, TRIM, { x: TOWX, y: 0.3, z: DZ });
    panel(1.05, 2.15, 0.16, 0x3d3a38, { x: TOWX, y: 0.3, z: DZ, shadow: false });
    k.box(0.5, 1.75, 0.06, C.wood, { x: TOWX - 0.27, y: 0.3, z: DZ + 0.17 });
    k.box(0.5, 1.75, 0.06, C.wood, { x: TOWX + 0.52 + 0.03, y: 0.3, z: DZ + 0.17 + 0.25, ry: -Math.PI / 2 + 0.25 });
    k.box(1.8, 0.15, 0.9, C.stone, { x: TOWX, z: DZ + 0.45 });
    k.box(1.6, 0.3, 0.5, C.stone, { x: TOWX, z: DZ + 0.25 });
    lancet({ x: TOWX, y: 4.9, z: DZ }, 0.4, 1.3);
    lancet({ x: TOWX - TW / 2, y: 4.9, z: TZ, ry: -Math.PI / 2 }, 0.4, 1.3);
    // belfry stage
    const BY = TH;
    k.box(TW + 0.2, 0.22, TW + 0.2, TRIM, { x: TOWX, y: BY - 0.1, z: TZ });
    k.box(TW - 0.1, 2.2, TW - 0.1, BRICK, { x: TOWX, y: BY, z: TZ });
    for (const ph of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
      const r = (TW - 0.1) / 2;
      for (const du of [-0.35, 0.35]) {
        const ox = Math.cos(ph) * du, oz = -Math.sin(ph) * du;
        panel(0.42, 1.45, 0.08, TRIM, { x: TOWX + Math.sin(ph) * r + ox, y: BY + 0.3, z: TZ + Math.cos(ph) * r + oz, ry: ph });
        panel(0.3, 1.3, 0.1, 0x3d3a38, { x: TOWX + Math.sin(ph) * r + ox, y: BY + 0.35, z: TZ + Math.cos(ph) * r + oz, ry: ph, shadow: false });
      }
    }
    k.box(TW + 0.3, 0.28, TW + 0.3, TRIM, { x: TOWX, y: BY + 2.2, z: TZ });
    for (const dx of [-1, 1]) for (const dz of [-1, 1]) {
      k.box(0.26, 0.5, 0.26, TRIM, { x: TOWX + dx * TW / 2, y: BY + 2.48, z: TZ + dz * TW / 2 });
      k.cone(0.17, 1.1, TRIM, { x: TOWX + dx * TW / 2, y: BY + 2.98, z: TZ + dz * TW / 2, seg: 6 });
    }
    const SY = BY + 2.48;
    k.cyl(0, 1.2, 5.6, C.slate, { x: TOWX, y: SY, z: TZ, seg: 8, ry: Math.PI / 8 });
    k.cyl(0, 1.24, 0.25, SLATE_A, { x: TOWX, y: SY + 1.6, z: TZ, seg: 8, ry: Math.PI / 8, shadow: false });
    k.cyl(0.03, 0.03, 0.9, C.granite, { x: TOWX, y: SY + 5.4, z: TZ, seg: 5 });
    k.box(0.4, 0.05, 0.05, C.granite, { x: TOWX, y: SY + 5.95, z: TZ });
    // ---- Ho Plaza and grounds ----
    const PZ0 = 5.4;
    k.box(23, 0.06, 11.5 - PZ0, C.path, { x: 0, z: (PZ0 + 11.5) / 2 });
    for (let x = -10; x <= 10; x += 2.5) k.box(0.12, 0.07, 11.5 - PZ0 - 0.2, 0xd6cdbd, { x, z: (PZ0 + 11.5) / 2, shadow: false });
    k.box(23, 0.08, 0.3, C.stone, { x: 0, z: PZ0 + 0.15 });
    for (const z of [7.2, 9.4, 11.25]) k.box(23, 0.075, 0.22, 0xc49b85, { x: 0, z, shadow: false });
    // planters with flowers
    for (const x of [-9.0, 8.4]) {
      k.box(1.4, 0.45, 1.4, C.stone, { x, z: 8.3 });
      k.box(1.2, 0.1, 1.2, 0x7a6a55, { x, y: 0.45, z: 8.3 });
      for (const [dx, dz, c] of [[-0.3, -0.3, 0xc9a24a], [0.3, -0.2, 0xd8a7a0], [0, 0.3, 0xe6dcc6], [-0.35, 0.3, 0xc58a8a], [0.35, 0.35, 0xc9a24a]]) {
        k.sphere(0.2, c, { x: x + dx, y: 0.62, z: 8.3 + dz, seg: 6 });
      }
    }
    // path around the apse to the back lawn
    k.box(0.9, 0.06, 12.4, C.path, { x: 8.75, z: -0.8 });
    k.box(8.3, 0.06, 0.9, C.path, { x: 4.6, z: -7.0 });
    k.box(1.5, 0.06, PZ0 - DZ - 0.9, C.path, { x: TOWX, z: (PZ0 + DZ + 0.9) / 2 });
    const shrub = (x, z, s = 0.45) => {
      const m = new THREE.Mesh(new THREE.IcosahedronGeometry(s, 0), k.mat(C.treeDark));
      k.place(m, { x, y: s * 0.7, z, ry: x * 3 });
    };
    for (const x of [-3.3, -2.5, -0.1, 0.7, 4.0, 4.9]) shrub(x, FZ + 0.55);
    for (const x of [TOWX - 1.2, TOWX + 1.25]) shrub(x, DZ + 0.4, 0.4);
    for (const dx of [-2.05, 2.05]) shrub(TX + dx, TF - 0.6, 0.5);
    const bigTree = (x, z, s, color) => {
      k.cyl(0.16 * s, 0.24 * s, 2.6 * s, C.trunk, { x, z, seg: 6 });
      const leaf = k.mat(color);
      for (const [dx, dy, dz, r] of [[0, 3.3, 0, 1.05], [0.65, 2.7, 0.3, 0.8], [-0.55, 2.8, -0.35, 0.85], [0.1, 2.6, -0.7, 0.7]]) {
        const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r * s, 0), leaf);
        k.place(m, { x: x + dx * s, y: dy * s, z: z + dz * s, rx: x + dx, ry: z + dy });
      }
    };
    bigTree(-8.6, -8.8, 1.6, C.tree);
    bigTree(8.4, -8.4, 1.75, C.treeDark);
    bigTree(1.6, -9.3, 1.2, C.tree);
    bigTree(9.6, 3.4, 1.05, C.tree);
    bigTree(-9.6, 3.6, 1.05, C.treeGold);
    // lamp posts and benches
    for (const x of [-7.2, -1.4, 6.4, 10.6]) {
      k.cyl(0.06, 0.08, 2.1, C.black, { x, z: PZ0 + 0.5, seg: 6 });
      k.box(0.26, 0.34, 0.26, C.cream, { x, y: 2.1, z: PZ0 + 0.5 });
      k.pyramid(0.36, 0.36, 0.22, C.black, { x, y: 2.44, z: PZ0 + 0.5 });
    }
    const bench = (x, z) => {
      k.box(1.3, 0.08, 0.4, C.wood, { x, y: 0.3, z });
      k.box(1.3, 0.3, 0.06, C.wood, { x, y: 0.42, z: z - 0.2 });
      for (const dx of [-0.55, 0.55]) k.box(0.06, 0.3, 0.36, C.black, { x: x + dx, z });
    };
    bench(1.0, PZ0 + 0.75);
    bench(3.6, PZ0 + 0.75);
    bench(5.0, -8.0);
    // people
    const SKIN = [0xe0b896, 0xc49a74, 0x8d6448, 0xf0cfb0];
    const person = (x, z, color, o = {}) => {
      const g = k.sub({ x, z, y: o.y || 0, ry: o.ry || 0 });
      if (o.sit) {
        k.box(0.2, 0.1, 0.3, 0x4a4f5a, { y: 0.38, z: 0.08, parent: g });
        k.cyl(0.11, 0.13, 0.36, color, { y: 0.4, parent: g, seg: 7 });
        k.sphere(0.1, SKIN[o.skin || 0], { y: 0.88, parent: g, seg: 8 });
      } else if (o.dress) {
        k.cyl(0.07, 0.24, 0.5, color, { parent: g, seg: 8 });
        k.cyl(0.08, 0.08, 0.2, color, { y: 0.48, parent: g, seg: 7 });
        k.sphere(0.1, SKIN[o.skin || 0], { y: 0.76, parent: g, seg: 8 });
      } else {
        k.box(0.18, 0.34, 0.12, o.legs ?? 0x4a4f5a, { parent: g });
        k.cyl(0.1, 0.12, 0.34, color, { y: 0.33, parent: g, seg: 7 });
        k.sphere(0.1, SKIN[o.skin || 0], { y: 0.77, parent: g, seg: 8 });
      }
      return g;
    };
    // a wedding party leaving the chapel
    person(TOWX - 0.22, DZ + 1.25, C.white, { dress: true, skin: 3 });
    person(TOWX + 0.22, DZ + 1.25, C.black, { legs: C.black, skin: 1 });
    person(TOWX - 1.1, DZ + 2.1, 0x8aa0b4, { dress: true, skin: 2, ry: 0.8 });
    person(TOWX + 1.0, DZ + 2.3, 0x9a8a6a, { skin: 0, ry: -0.9 });
    person(TOWX + 1.4, DZ + 1.7, 0xb59aa6, { dress: true, skin: 1, ry: -1.2 });
    person(1.3, PZ0 + 0.85, 0x7d8f6a, { sit: true, skin: 2, ry: Math.PI });
    person(4.75, -7.92, 0xa58a8f, { sit: true, skin: 3 });
    // walkers crossing Ho Plaza
    const walkers = [
      [-6, 8.2, 0.55, C.cornellRed, 0], [3, 8.4, 0.5, 0x6c7f95, 1], [-1, 9.8, -0.45, 0x8f7a63, 2],
      [7, 10.6, -0.6, 0x5f6b5a, 3], [-9, 10.7, -0.5, 0xa98f72, 1],
    ].map(([x0, z, v, c, sk]) => ({ g: person(x0, z, c, { skin: sk, ry: v > 0 ? Math.PI / 2 : -Math.PI / 2 }), x0, v }));
    // two birds circling the spire
    const birds = [0, Math.PI].map((a0) => {
      const g = k.sub({ x: TOWX, y: SY + 3, z: TZ });
      const w1 = k.box(0.3, 0.03, 0.1, C.granite, { x: 0.15, parent: g, shadow: false });
      const w2 = k.box(0.3, 0.03, 0.1, C.granite, { x: -0.15, parent: g, shadow: false });
      return { g, w1, w2, a0 };
    });
    k.tick((t) => {
      for (const w of walkers) {
        w.g.position.x = ((w.x0 + t * w.v + 10.8) % 21.6 + 21.6) % 21.6 - 10.8;
        w.g.position.y = Math.abs(Math.sin(t * 6 + w.x0)) * 0.03;
      }
      for (const b of birds) {
        const a = b.a0 + t * 0.35;
        b.g.position.set(TOWX + Math.cos(a) * 3.2, SY + 3 + Math.sin(t * 0.8 + b.a0) * 0.4, TZ + Math.sin(a) * 3.2);
        b.g.rotation.y = -a;
        const f = Math.sin(t * 5 + b.a0) * 0.4;
        b.w1.rotation.z = f; b.w2.rotation.z = -f;
      }
    });
  },
};

// Beebe Lake & Triphammer Falls: Fall Creek leaves the lake over the stepped Beebe dam,
// slides across a shale ledge and drops into the gorge beside the old Hydraulic Lab.
// The 1997 footbridge crosses just below the falls; Sackett stone bridge spans the inlet.
const XS = [-11.5, -10, -8.5, -6.5, -4.5, -2.5, -1, 0, 1.5, 2.7, 3.3, 5, 7, 9, 11.5];
const NZ = [-1.0, -1.6, -3.0, -3.6, -3.8, -3.4, -2.6, -2.3, -2.2, -2.3, -3.3, -3.8, -3.0, -2.5, -2.3];
const SZ = [0.9, 1.4, 2.6, 3.2, 3.4, 3.0, 2.4, 2.2, 2.0, 2.1, 2.5, 2.6, 2.1, 2.3, 2.3];
const at = (arr, x) => {
  for (let i = 1; i < XS.length; i++) if (x <= XS[i]) {
    const f = (x - XS[i - 1]) / (XS[i] - XS[i - 1]);
    return arr[i - 1] + (arr[i] - arr[i - 1]) * f;
  }
  return arr[arr.length - 1];
};
const SHALE = 0xa39886, SHALE2 = 0x8f8474, SKIN = [0xe2c4a6, 0xc49a78, 0x9a7458];

export default {
  credit: 'built by agent 1',
  build(k) {
    const { C, THREE } = k;
    k.hideGround();
    const H = 11.5;
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

    const slab = (pts, y0, y1, mats) => {
      const s = new THREE.Shape();
      pts.forEach(([x, z], i) => (i ? s.lineTo(x, -z) : s.moveTo(x, -z)));
      const g = new THREE.ExtrudeGeometry(s, { depth: y1 - y0, bevelEnabled: false });
      g.rotateX(-Math.PI / 2); g.translate(0, y0, 0);
      return k.place(new THREE.Mesh(g, mats));
    };
    // A flat strip from point a to point b (used for trails, strata, railings).
    const strip = (a, b, w, h, color, y, o = {}) => {
      const dx = b[0] - a[0], dz = b[1] - a[1];
      return k.box(Math.hypot(dx, dz) + (o.ext ?? 0), h, w, color,
        { x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, y, ry: Math.atan2(-dz, dx), shadow: o.shadow });
    };

    // --- Terrain: two wooded banks, a lake basin and a shale gorge ---
    const bank = [k.mat(C.grass), k.mat(SHALE)];
    slab([[-H, -H], [H, -H], ...XS.map((x, i) => [x, NZ[i]]).reverse()], -2.6, 0, bank);
    slab([...XS.map((x, i) => [x, SZ[i]]), [H, H], [-H, H]], -2.6, 0, bank);
    slab([[-H, -H], [H, -H], [H, H], [-H, H]], -3, -2.6, [k.mat(C.granite), k.mat(SHALE2)]);

    const li = XS.map((_, i) => i).filter((i) => XS[i] <= 0);
    const lake = [...li.map((i) => [XS[i], NZ[i]]), ...li.map((i) => [XS[i], SZ[i]]).reverse()];
    slab(lake, -2.6, -1.0, [k.mat(C.stone), k.mat(C.stone)]);
    const lakeMat = k.mat(C.water, { roughness: 0.3, transparent: true, opacity: 0.94 });
    const lw = slab(lake, -1.0, -0.6, [lakeMat, lakeMat]);
    lw.userData.noShadow = true;
    k.tick((t) => { lw.position.y = Math.sin(t * 1.1) * 0.025; });

    // layered shale strata on the gorge walls
    for (let i = 7; i < XS.length - 1; i++) {
      for (const [y, c] of [[-2.15, SHALE2], [-1.55, C.sandstone], [-0.95, SHALE2], [-0.4, C.stone]]) {
        const ext = i < XS.length - 2 ? 0.08 : -0.1;
        strip([XS[i], NZ[i] + 0.05], [XS[i + 1], NZ[i + 1] + 0.05], 0.14, 0.1, c, y, { ext });
        strip([XS[i], SZ[i] - 0.05], [XS[i + 1], SZ[i + 1] - 0.05], 0.14, 0.1, c, y, { ext });
      }
    }

    // --- Beebe dam: a stepped concrete spillway with water sheeting down each step ---
    const foamMat = k.mat(C.foam, { transparent: true, opacity: 0.85, roughness: 0.4 });
    const sheetMat = k.mat(0xb7d0d8, { transparent: true, opacity: 0.8, roughness: 0.3 });
    const NSTEP = 7, SW = 0.18, top = (i) => -0.6 - i * 0.13;
    const risers = [];
    for (let i = 0; i < NSTEP; i++) {
      k.box(SW, top(i) + 2.6, 4.9, C.concrete, { x: i * SW + SW / 2, y: -2.6, z: -0.05 });
      k.box(SW, 0.03, 4.3, sheetMat, { x: i * SW + SW / 2, y: top(i), z: -0.05, shadow: false });
      const drop = i < NSTEP - 1 ? 0.13 : top(i) + 1.5;
      risers.push(k.box(0.04, drop, 4.3, foamMat, { x: (i + 1) * SW + 0.02, y: top(i) - drop, z: -0.05, shadow: false }));
    }
    k.tick((t) => risers.forEach((r, i) => { r.scale.z = 0.97 + 0.03 * Math.sin(t * 4 - i * 0.9); }));
    // gate house at the south end of the dam
    k.box(1.0, 0.9, 0.9, C.concrete, { x: 0.3, z: 2.75 });
    k.box(1.1, 0.12, 1.0, C.granite, { x: 0.3, y: 0.9, z: 2.75 });
    k.box(0.3, 0.45, 0.04, C.window, { x: 0.3, y: 0.2, z: 3.21, shadow: false });

    // --- Shale ledge and the main drop of Triphammer Falls ---
    const L0 = NSTEP * SW, L1 = 2.7;
    k.box(L1 - L0, 1.1, 4.9, SHALE2, { x: (L0 + L1) / 2, y: -2.6, z: -0.05 });
    k.box(L1 - L0, 0.03, 2.6, sheetMat, { x: (L0 + L1) / 2, y: -1.5, z: -0.45, shadow: false });
    for (const [x, z, s] of [[2.2, 1.1, 0.5], [1.7, -2.0, 0.4], [2.5, 0.95, 0.35], [2.0, -1.75, 0.3]])
      k.box(s, s * 0.5, s * 0.8, SHALE, { x, y: -1.5, z, ry: x + z });
    const fall1 = k.box(0.08, 1.12, 1.7, foamMat, { x: L1 + 0.05, y: -2.6, z: -0.9, shadow: false });
    const fall2 = k.box(0.08, 1.12, 0.45, foamMat, { x: L1 + 0.05, y: -2.6, z: 0.45, shadow: false });
    // spray droplets sliding down the fall, and mist at its foot
    const drops = [];
    for (let i = 0; i < 6; i++) drops.push(k.box(0.06, 0.12, 0.12, C.white, { x: L1 + 0.11, z: -1.4 + i * 0.25, shadow: false }));
    const mist = [];
    for (let i = 0; i < 5; i++) mist.push(k.sphere(0.22 + (i % 2) * 0.08, foamMat, { x: L1 + 0.35 + (i % 3) * 0.2, y: -2.42, z: -1.3 + i * 0.4, seg: 8, shadow: false }));
    k.tick((t) => {
      drops.forEach((d, i) => { const f = (t * 0.9 + i * 0.37) % 1; d.position.y = -1.55 - f * 1.0; });
      mist.forEach((m, i) => { const s = 1 + 0.15 * Math.sin(t * 2 + i); m.scale.set(s, 0.6 * s, s); });
      fall1.scale.z = 1 + 0.02 * Math.sin(t * 5);
      fall2.scale.z = 1 + 0.04 * Math.sin(t * 6 + 1);
    });

    // --- Old Hydraulic Laboratory, built of stone into the south wall below the dam ---
    const lab = { x: 3.7, z: 2.0, w: 1.5, d: 1.3 };
    k.box(lab.w, 2.95, lab.d, C.limestone, { x: lab.x, y: -2.6, z: lab.z });
    k.box(lab.w + 0.1, 0.12, lab.d + 0.1, C.granite, { x: lab.x, y: 0.35, z: lab.z });
    k.box(0.5, 0.65, 0.04, C.window, { x: lab.x, y: -2.45, z: lab.z - lab.d / 2 - 0.02, shadow: false });
    k.cyl(0.25, 0.25, 0.04, C.window, { x: lab.x, y: -1.8, z: lab.z - lab.d / 2 - 0.02, rx: Math.PI / 2, seg: 12, shadow: false });
    k.windows({ x: lab.x, y: -2.6, z: lab.z, w: lab.w, d: lab.d, face: 'back', rows: 2, cols: 3, ww: 0.18, wh: 0.3, gapY: 0.6, y0: 1.5 });
    k.windows({ x: lab.x, y: -2.6, z: lab.z, w: lab.w, d: lab.d, face: 'right', rows: 3, cols: 2, ww: 0.18, wh: 0.3, gapY: 0.6, y0: 0.9 });

    // --- Fall Creek in the gorge, with rocks ---
    k.water(8.6, 6.4, { x: 7.1, y: -2.5, z: -0.6, color: C.waterDeep });
    k.box(1.2, 0.03, 2.4, foamMat, { x: L1 + 0.7, y: -2.44, z: -0.5, shadow: false });
    for (let i = 0; i < 14; i++) {
      const x = 3.6 + rnd() * 7.6, side = i % 2 ? at(NZ, x) + 0.35 : at(SZ, x) - 0.35;
      const s = 0.25 + rnd() * 0.3;
      k.box(s, s * 0.6, s * 0.8, i % 3 ? C.stone : SHALE, { x, y: -2.6, z: side + (rnd() - 0.5) * 0.5, ry: rnd() * 3 });
    }

    // foam flecks drifting downstream, and a few ducks on the lake
    const flecks = [];
    for (let i = 0; i < 7; i++) flecks.push(k.box(0.22, 0.02, 0.1, C.foam, { y: -2.35, shadow: false }));
    const ducks = [[-3.2, -1.2], [-3.5, -0.8], [-2.9, -0.7], [-8.2, 1.9]].map(([x, z], i) => {
      const d = k.sub({ x, z, y: -0.6, ry: i });
      k.box(0.16, 0.08, 0.09, i === 3 ? C.white : C.wood, { parent: d });
      k.sphere(0.04, i % 2 ? C.treeDark : C.wood, { x: 0.07, y: 0.12, parent: d, seg: 6 });
      return d;
    });
    k.tick((t) => {
      flecks.forEach((f, i) => {
        const u = (t * 0.06 + i / 7) % 1, x = 3.4 + u * 7.8;
        f.position.set(x, -2.35, -0.6 + Math.sin(i * 2.3 + u * 6) * 1.2);
      });
      ducks.forEach((d, i) => { d.position.x += Math.sin(t * 0.5 + i) * 0.002; d.position.y = -0.6 + Math.sin(t * 1.1) * 0.025; });
    });

    // --- Triphammer footbridge (1997): a slim steel span just below the falls ---
    const BX = 1.95, BZ0 = -3.9, BZ1 = 3.7;
    k.box(0.95, 0.12, BZ1 - BZ0, C.concrete, { x: BX, y: 0.12, z: (BZ0 + BZ1) / 2 });
    for (const dx of [-0.32, 0.32]) k.box(0.1, 0.3, BZ1 - BZ0 - 0.4, C.slate, { x: BX + dx, y: -0.18, z: (BZ0 + BZ1) / 2 });
    for (const z of [BZ0 + 0.3, BZ1 - 0.3]) k.box(1.1, 0.24, 0.9, C.concrete, { x: BX, y: 0, z });
    for (const dx of [-0.44, 0.44]) {
      k.box(0.05, 0.05, BZ1 - BZ0, C.black, { x: BX + dx, y: 0.62, z: (BZ0 + BZ1) / 2 });
      k.box(0.03, 0.03, BZ1 - BZ0, C.black, { x: BX + dx, y: 0.4, z: (BZ0 + BZ1) / 2 });
      for (let z = BZ0 + 0.1; z <= BZ1; z += 0.55) k.box(0.04, 0.4, 0.04, C.black, { x: BX + dx, y: 0.24, z });
    }

    // --- Sackett Bridge: stone arch over the inlet where Fall Creek enters the lake ---
    {
      const SX = -9.6, span = 4.6, hgt = 1.05;
      const s = new THREE.Shape();
      s.moveTo(-span / 2, 0); s.lineTo(span / 2, 0); s.lineTo(span / 2, hgt); s.lineTo(-span / 2, hgt); s.lineTo(-span / 2, 0);
      const hole = new THREE.Path();
      hole.moveTo(-1.35, 0); hole.absarc(0, 0, 1.35, Math.PI, 0, true); hole.lineTo(-1.35, 0);
      s.holes.push(hole);
      const g = new THREE.ExtrudeGeometry(s, { depth: 0.85, bevelEnabled: false });
      g.translate(0, 0, -0.425); g.rotateY(Math.PI / 2);
      k.place(new THREE.Mesh(g, k.mat(C.sandstone)), { x: SX, y: -0.8, z: -0.1 });
      for (const dx of [-0.38, 0.38]) k.box(0.12, 0.22, span, C.stone, { x: SX + dx, y: 0.25, z: -0.1 });
    }

    // --- Werly Island, with a couple of trees ---
    slab([[-6.2, 0.4], [-5.6, -0.1], [-4.9, 0.1], [-4.7, 0.7], [-5.3, 1.2], [-6.0, 1.0]], -1.0, -0.45, [k.mat(C.grassDark), k.mat(SHALE)]);
    k.tree(-5.6, 0.5, { s: 0.45, y: -0.45, kind: 'pine', color: C.treeDark });
    k.tree(-5.1, 0.75, { s: 0.38, y: -0.45, color: C.treeAutumn });

    // --- Trails around the lake and to the bridge ---
    const trails = [
      [...[-11.5, -10, -8.5, -6.5, -4.5, -2.5, -1].map((x) => [x, at(NZ, x) - 0.9]), [1.2, -3.6], [BX, BZ0]],
      [...[-11.5, -10, -8.5, -6.5, -4.5, -2.5, -1.2].map((x) => [x, at(SZ, x) + 0.9]), [1.4, 3.9], [BX, BZ1]],
      [[BX, BZ0], [BX + 0.6, -6], [BX + 0.2, -8.5], [BX + 1.2, -11.5]],
      [[BX, BZ1], [BX + 0.8, 5.8], [BX + 2.8, 6.4], [6.8, 3.6], [11.5, 3.4]],
      [[BX + 2.8, 6.4], [BX + 3.4, 9], [BX + 2.6, 11.5]],
    ];
    const inside = ([x, z]) => [Math.max(-11.1, Math.min(11.1, x)), Math.max(-11.1, Math.min(11.1, z))];
    for (const tr of trails) for (let i = 0; i < tr.length - 1; i++) strip(inside(tr[i]), inside(tr[i + 1]), 0.5, 0.03, C.path, 0, { ext: 0.4, shadow: false });

    // --- Benches, lamp posts and people ---
    const bench = (x, z, ry) => {
      const g = k.sub({ x, z, ry });
      k.box(0.6, 0.08, 0.22, C.wood, { y: 0.16, parent: g });
      k.box(0.6, 0.2, 0.05, C.wood, { y: 0.24, z: -0.1, parent: g });
      for (const dx of [-0.24, 0.24]) k.box(0.05, 0.16, 0.2, C.black, { x: dx, parent: g });
    };
    bench(-4.5, -5.25, 0); bench(-7.5, 4.15, Math.PI); bench(6.6, 4.3, Math.PI * 0.95);
    const lamp = (x, z) => {
      k.cyl(0.04, 0.05, 1.1, C.black, { x, z, seg: 6 });
      k.cyl(0.1, 0.06, 0.18, C.cream, { x, y: 1.1, z, seg: 6 });
      k.cone(0.12, 0.08, C.black, { x, y: 1.28, z, seg: 6 });
    };
    lamp(BX - 0.65, BZ0 - 0.2); lamp(BX + 0.65, BZ0 - 0.2); lamp(BX - 0.65, BZ1 + 0.2); lamp(BX + 0.65, BZ1 + 0.2);
    lamp(-2.5, -4.6); lamp(-2.5, 4.3);
    const coats = [C.cornellRed, C.slate, C.cream, C.treeDark, C.gold, C.brickDark];
    const person = (x, z, y = 0, c = 0, sit = false) => {
      const g = k.sub({ x, z, y });
      k.cyl(0.07, 0.09, sit ? 0.25 : 0.38, coats[c % coats.length], { y: sit ? 0.18 : 0, parent: g, seg: 6 });
      k.sphere(0.07, SKIN[c % 3], { y: sit ? 0.5 : 0.45, parent: g, seg: 8 });
      return g;
    };
    // on the bridge, looking up at the falls
    person(BX - 0.3, -1.2, 0.24, 0); person(BX - 0.3, -0.9, 0.24, 2); person(BX - 0.25, 1.1, 0.24, 1); person(BX + 0.2, -2.8, 0.24, 4);
    person(-4.5, -5.25, 0, 3, true); person(-7.5, 4.15, 0, 5, true);
    const walker = person(0, 0, 0, 1);
    const walkPts = trails[0];
    // a jogger loops along the north lake trail
    k.tick((t) => {
      const f = (t * 0.04) % 1, seg = f * (walkPts.length - 2), i = Math.floor(seg), u = seg - i;
      const a = walkPts[i], b = walkPts[i + 1];
      walker.position.set(a[0] + (b[0] - a[0]) * u, Math.abs(Math.sin(t * 9)) * 0.03, a[1] + (b[1] - a[1]) * u);
    });

    // a red kayak drifting on the lake
    const kayak = k.sub({ x: -7, y: -0.6, z: 1.4 });
    const hull = k.sphere(0.5, C.cornellRed, { parent: kayak, seg: 10 });
    hull.scale.set(1, 0.18, 0.22);
    k.cyl(0.06, 0.08, 0.22, C.slate, { parent: kayak, seg: 6 });
    k.sphere(0.065, SKIN[1], { parent: kayak, y: 0.28, seg: 8 });
    const paddle = k.box(0.04, 0.03, 0.9, C.wood, { parent: kayak, y: 0.18 });
    k.tick((t) => {
      kayak.position.x = -7 + Math.sin(t * 0.15) * 2.2;
      kayak.position.y = -0.6 + Math.sin(t * 1.4) * 0.02;
      kayak.rotation.y = Math.cos(t * 0.15) > 0 ? 0 : Math.PI;
      paddle.rotation.x = Math.sin(t * 3) * 0.5;
    });

    // --- Wooded banks: hemlocks and hardwoods, kept off the trails and water ---
    const segDist = (p, a, b) => {
      const dx = b[0] - a[0], dz = b[1] - a[1], l = dx * dx + dz * dz;
      const u = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / l));
      return Math.hypot(p[0] - a[0] - u * dx, p[1] - a[1] - u * dz);
    };
    const clear = (x, z, r) => {
      if (z > at(NZ, x) - r - 0.2 && z < at(SZ, x) + r + 0.2) return false;
      for (const tr of trails) for (let i = 0; i < tr.length - 1; i++) if (segDist([x, z], tr[i], tr[i + 1]) < r + 0.3) return false;
      if (Math.abs(x - BX) < 1.6 && Math.abs(z) < 5) return false;
      if (Math.abs(x - 0.3) < 1.2 && z > 2 && z < 4) return false;
      if (x > 2.6 && x < 5 && z > 1 && z < 3.6) return false;
      return true;
    };
    const leaves = [C.tree, C.treeDark, C.tree, C.treeAutumn, C.treeGold, C.grassDark];
    const placed = [];
    for (let n = 0, tries = 0; n < 62 && tries < 2000; tries++) {
      const x = -10.6 + rnd() * 21.2, z = -10.6 + rnd() * 21.2, s = 0.45 + rnd() * 0.3, r = 1.25 * s;
      if (!clear(x, z, r * 0.8) || placed.some(([px, pz, pr]) => Math.hypot(px - x, pz - z) < (pr + r) * 0.75)) continue;
      placed.push([x, z, r]);
      const pine = rnd() < 0.4;
      k.tree(x, z, { s, kind: pine ? 'pine' : undefined, color: pine ? C.treeDark : leaves[Math.floor(rnd() * leaves.length)] });
      n++;
    }

    // Turn the plot so the gorge runs toward the viewer and the falls face the camera.
    const turn = new THREE.Group();
    turn.rotation.y = -Math.PI / 2;
    [...k.group.children].forEach((c) => turn.add(c));
    k.group.add(turn);
  },
};

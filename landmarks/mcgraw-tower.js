// McGraw Tower & Uris Library at the top of Libe Slope.
// +z is west (Libe Slope falls toward the lake), +x is south (toward Ho Plaza).
export default {
  credit: 'built by agent 6',
  build(k) {
    const { C, THREE } = k;
    const EDGE = (x) => 2.1 + 0.45 * Math.cos(x * 0.28);
    const H = (x, z) => {
      const d = z - EDGE(x);
      if (d <= 0) return 0;
      const s = Math.min(d / (11.6 - EDGE(x)), 1);
      return -2.45 * (s * s * (3 - 2 * s)) * (0.85 + 0.15 * s) + 0.08 * Math.sin(x * 0.9) * Math.sin(z * 0.7) * s;
    };

    // Terrain: plateau at y=0, Libe Slope falling toward +z.
    k.hideGround();
    const N = 32, P = 24;
    const top = new THREE.PlaneGeometry(P, P, N, N); top.rotateX(-Math.PI / 2);
    const pos = top.attributes.position;
    for (let i = 0; i < pos.count; i++) pos.setY(i, H(pos.getX(i), pos.getZ(i)));
    top.computeVertexNormals();
    const turf = new THREE.Mesh(top, k.mat(C.grass));
    turf.userData.noShadow = true; k.place(turf);
    const skirt = (pts) => {
      const v = [];
      for (let i = 0; i < pts.length - 1; i++) {
        const [x0, z0] = pts[i], [x1, z1] = pts[i + 1];
        const a = [x0, H(x0, z0), z0], b = [x1, H(x1, z1), z1], c = [x1, -3, z1], d = [x0, -3, z0];
        v.push(...a, ...d, ...b, ...b, ...d, ...c);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals();
      const m = new THREE.Mesh(g, k.mat(C.grass, { side: THREE.DoubleSide }));
      m.userData.noShadow = true; k.place(m);
    };
    const line = (fn) => Array.from({ length: N + 1 }, (_, i) => fn(-P / 2 + (P * i) / N));
    skirt(line((t) => [t, P / 2])); skirt(line((t) => [t, -P / 2]));
    skirt(line((t) => [P / 2, t])); skirt(line((t) => [-P / 2, t]));

    // Uris Library: long west wing (A. D. White) along the slope, older wing behind.
    const stone = C.sandstone;
    k.box(12, 6.5, 5, stone, { x: -3.5, z: -1.5 });
    k.roof(12.4, 5.6, 3.2, C.slate, { x: -3.5, y: 6.5, z: -1.5 });
    k.box(9, 5, 5, stone, { x: -2.5, z: -7 });
    k.pyramid(9.4, 5.4, 3, C.slate, { x: -2.5, y: 5, z: -7 });

    // McGraw Tower
    const TX = 4.8, TZ = -0.3;
    k.box(3.4, 0.8, 3.4, stone, { x: TX, z: TZ });
    k.box(3, 17, 3, stone, { x: TX, y: 0.8, z: TZ });
    k.box(3.3, 0.4, 3.3, C.limestone, { x: TX, y: 17.4, z: TZ });
    k.pyramid(3.3, 3.3, 5.2, C.slate, { x: TX, y: 17.8, z: TZ });
  },
};

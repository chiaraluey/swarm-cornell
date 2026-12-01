// Beebe Lake & Triphammer Falls: Fall Creek pours from the lake over the dam into the gorge.
const XS = [-11.5, -10, -8.5, -6.5, -4.5, -2.5, -1, 0, 1.5, 3, 5, 7, 9, 11.5];
const NZ = [-1.0, -1.6, -3.0, -3.6, -3.8, -3.4, -2.6, -2.3, -2.2, -2.2, -2.4, -2.6, -2.4, -2.3];
const SZ = [0.9, 1.4, 2.6, 3.2, 3.4, 3.0, 2.4, 2.2, 2.0, 2.0, 1.8, 2.0, 2.3, 2.3];

export default {
  credit: 'built by agent 1',
  build(k) {
    const { C, THREE } = k;
    k.hideGround();
    const H = 11.5;
    const slab = (pts, y0, y1, mats) => {
      const s = new THREE.Shape();
      pts.forEach(([x, z], i) => (i ? s.lineTo(x, -z) : s.moveTo(x, -z)));
      const g = new THREE.ExtrudeGeometry(s, { depth: y1 - y0, bevelEnabled: false });
      g.rotateX(-Math.PI / 2); g.translate(0, y0, 0);
      return k.place(new THREE.Mesh(g, mats));
    };
    const bank = [k.mat(C.grass), k.mat(C.stone)];
    const north = [[-H, -H], [H, -H], ...XS.map((x, i) => [x, NZ[i]]).reverse()];
    const south = [...XS.map((x, i) => [x, SZ[i]]), [H, H], [-H, H]];
    slab(north, -2.6, 0, bank);
    slab(south, -2.6, 0, bank);
    slab([[-H, -H], [H, -H], [H, H], [-H, H]], -3, -2.6, [k.mat(C.granite), k.mat(C.granite)]);

    const lakeIdx = XS.map((x, i) => i).filter((i) => XS[i] <= 0);
    const lake = [...lakeIdx.map((i) => [XS[i], NZ[i]]), ...lakeIdx.map((i) => [XS[i], SZ[i]]).reverse()];
    slab(lake, -2.6, -1.0, [k.mat(C.stone), k.mat(C.stone)]);
    const lw = slab(lake, -1.0, -0.6, [k.mat(C.water, { roughness: 0.25 }), k.mat(C.water)]);
    lw.userData.noShadow = true;

    k.box(0.7, 2.3, 4.6, C.concrete, { x: 0.2, y: -2.6, z: -0.1 });
    k.box(0.4, 0.05, 4.4, C.foam, { x: 0.75, y: -0.6, z: -0.1 });
    k.water(10.8, 4.2, { x: 6.2, y: -2.75, z: -0.1 });

    k.box(0.9, 0.25, 7, C.granite, { x: 2.6, y: 0.1, z: -0.1 });
    for (const [x, z] of [[-6, -8], [-3, -6], [4, -6], [8, -8], [-8, 7], [-3, 6], [5, 6], [9, 8], [-10, -4], [-10, 5]]) k.tree(x, z);
  },
};

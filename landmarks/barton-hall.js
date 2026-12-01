// Barton Hall: the 1915 New York State Drill Hall. Grey limestone walls, a crenellated
// armory head house with its big corner tower, and the long clerestory roof over the drill floor.
export default {
  credit: 'built by agent 10',
  build(k) {
    const { C, THREE } = k;
    const STONE = 0x9c968c, ROOF = 0x6b6862;
    const X0 = -6.5, X1 = 9.5, L = X1 - X0, CX = (X0 + X1) / 2, HZ = 5.5, WALL = 3.2;

    // drill shed body
    k.box(L, WALL, HZ * 2, STONE, { x: CX });
    // roof profile in (z, y), extruded along x
    const prof = [[-5.75, 3.2], [5.75, 3.2], [5.75, 3.35], [3.3, 5.0], [3.3, 6.0], [3.6, 6.0], [0, 7.7], [-3.6, 6.0], [-3.3, 6.0], [-3.3, 5.0], [-5.75, 3.35]];
    const s = new THREE.Shape(); prof.forEach(([u, v], i) => (i ? s.lineTo(u, v) : s.moveTo(u, v)));
    const rg = new THREE.ExtrudeGeometry(s, { depth: L + 0.2, bevelEnabled: false });
    rg.translate(0, 0, -(L + 0.2) / 2); rg.rotateY(-Math.PI / 2);
    k.place(new THREE.Mesh(rg, k.mat(ROOF)), { x: CX });
    for (const sz of [1, -1]) k.box(L - 0.6, 0.85, 0.06, C.glass, { x: CX, y: 5.08, z: sz * 3.33 });

    // head house + tower
    k.box(4.6, 6, 10, STONE, { x: -8.7 });
    k.box(3.4, 10.5, 3.4, STONE, { x: -9.3, z: 3.6 });
  },
};

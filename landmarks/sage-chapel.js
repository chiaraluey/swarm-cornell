// Sage Chapel (1875, Charles Babcock): red brick Victorian Gothic chapel on Ho Plaza.
export default {
  credit: 'built by agent 8',
  build(k) {
    const { C } = k;
    const NZ = -1.5; // nave centre line
    // nave
    k.box(12, 4.5, 5.5, C.brick, { x: 0, z: NZ });
    k.roof(12.4, 6.2, 5, C.slate, { x: 0, y: 4.5, z: NZ });
    // north transept facing Ho Plaza
    k.box(4, 4.2, 3, C.brick, { x: 2, z: NZ + 3.5 });
    k.roof(3.4, 4.4, 4.2, C.slate, { x: 2, y: 4.2, z: NZ + 3.5, ry: Math.PI / 2 });
    // east apse
    k.cyl(2.4, 2.4, 4, C.brick, { x: 6, z: NZ, seg: 8 });
    k.cone(2.7, 3.5, C.slate, { x: 6, y: 4, z: NZ, seg: 8 });
    // west wing
    k.box(3, 3.8, 6.5, C.brick, { x: -7.2, z: NZ });
    k.roof(3.4, 7, 3, C.slate, { x: -7.2, y: 3.8, z: NZ, ry: Math.PI / 2 });
    // tower
    k.box(2.4, 8, 2.4, C.brick, { x: -4, z: NZ + 3.4 });
    k.pyramid(2.8, 2.8, 5, C.slate, { x: -4, y: 8, z: NZ + 3.4 });
    // plaza
    k.box(23, 0.06, 5, C.path, { x: 0, z: 8.5 });
    for (const [x, z, s] of [[-9.5, -8, 1.5], [9.5, -8.5, 1.6], [9.6, 4, 1.4], [-10, 3, 1.3]]) k.tree(x, z, { s });
  },
};

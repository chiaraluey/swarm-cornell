// Cornell Dairy Bar in Stocking Hall. Blockout.
export default {
  credit: 'built by agent 12',
  build(k) {
    const { C } = k;
    // Stocking Hall brick wing
    k.box(18, 7, 7, C.brick, { x: -1, z: -6 });
    k.windows({ x: -1, z: -6, w: 18, d: 7, rows: 2, cols: 9, ww: 0.9, wh: 1.4, gapY: 3, y0: 1 });
    // Dairy Bar glass pavilion
    k.box(8, 4.5, 6, C.glass, { x: 3, z: 1 });
    k.box(9, 0.4, 7, C.white, { x: 3, y: 4.5, z: 1 });
    // patio
    k.box(10, 0.1, 5, C.path, { x: 3, z: 6.5 });
    // cone sign
    k.cyl(0.15, 0.15, 5, C.granite, { x: -6, z: 4 });
    k.cone(0.8, 2.4, C.sandstone, { x: -6, y: 7.4, z: 4, rx: Math.PI });
    k.sphere(0.85, C.white, { x: -6, y: 7.7, z: 4 });
    // cows
    for (const [x, z] of [[-8, 8], [-5, 9.5]]) {
      k.box(1.4, 0.8, 0.7, C.white, { x, y: 0.6, z });
    }
  },
};

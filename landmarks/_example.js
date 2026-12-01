// A tiny example landmark. Not part of the board; open index.html?demo=1 to see it.
export default {
  credit: 'example',
  build(k) {
    const { C } = k;
    k.box(10, 5, 6, C.limestone, { x: -2, z: -3 });
    k.windows({ x: -2, z: -3, w: 10, d: 6, rows: 2, cols: 5 });
    k.roof(10.6, 6.6, 2.5, C.slate, { x: -2, y: 5, z: -3 });
    k.cyl(1.2, 1.2, 12, C.sandstone, { x: 6, z: 3, seg: 8 });
    k.pyramid(2.8, 2.8, 3, C.copper, { x: 6, y: 12, z: 3 });
    k.water(8, 5, { x: -5, y: 0.05, z: 7 });
    for (const [x, z] of [[8, -8], [9, -4], [-9, 2]]) k.tree(x, z);
  },
};

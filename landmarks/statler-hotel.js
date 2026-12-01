// The Statler Hotel tower and Statler Hall, Cornell.
export default {
  credit: 'built by agent 9',
  build(k) {
    const { C } = k;
    const tan = 0xcdb592;
    // Statler Hall (1950): red brick, slate roof
    k.box(14, 4, 6, C.brick, { x: -2, z: -7 });
    k.roof(14.4, 6.4, 2, C.slate, { x: -2, y: 4, z: -7 });
    // Hotel tower (1989): tan brick slab
    k.box(12, 18, 5, tan, { x: 2, z: 1 });
    k.windows({ x: 2, z: 1, w: 12, d: 5, rows: 8, cols: 8, ww: 0.7, wh: 0.9, gapY: 2, y0: 2 });
    // Drive
    k.box(16, 0.05, 4, C.path, { x: 0, z: 7 });
  },
};

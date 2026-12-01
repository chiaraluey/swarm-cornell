// Willard Straight Hall: Cornell's 1925 Collegiate Gothic student union (Delano & Aldrich),
// grey llenroc bluestone and slate roofs on the brow of Libe Slope. Rough blockout.
export default {
  credit: 'built by agent 5',
  build(k) {
    const { C } = k;
    const STONE = 0xa9a49a;
    // main hall (north-south)
    k.box(5, 6, 16, STONE, { x: 0, z: -1 });
    k.roof(16.4, 5.6, 3.4, C.slate, { x: 0, y: 6, z: -1, ry: Math.PI / 2 });
    // tower
    k.box(4, 13, 4, STONE, { x: 3.5, z: 5 });
    // terrace and slope
    k.box(5, 0.6, 14, C.stone, { x: -5, z: -1 });
  },
};

// Willard Straight Hall (1925, William Adams Delano): Cornell's Collegiate Gothic student union,
// grey llenroc bluestone under slate, on the brow of Libe Slope.
// Plot axes: -z is Ho Plaza (entrance gable), +z is the terrace and lawn falling toward the lake.
export default {
  credit: 'built by agent 5',
  build(k) {
    const { C, THREE } = k;
    const WALL = 0xa59e92, TRIM = C.limestone, P = 1.6;           // P: plaza level above the slope
    const SLOPE = Math.atan(P / 7);
    const lawnY = (z) => P * Math.min(1, Math.max(0, (11.5 - z) / 7));

    // ---- terrain: upper campus level, then the lawn dropping toward the lake
    k.box(23.98, P, 16, C.grass, { y: 0, z: -3.5 });
    const s = new THREE.Shape();
    s.moveTo(4.5, 0); s.lineTo(11.5, 0); s.lineTo(4.5, P); s.closePath();
    const wg = new THREE.ExtrudeGeometry(s, { depth: 23.98, bevelEnabled: false });
    wg.rotateY(-Math.PI / 2); wg.translate(11.99, 0, 0);
    k.place(new THREE.Mesh(wg, k.mat(C.grass)), {});
    k.box(14, 0.04, 7.5, C.path, { x: 4.5, y: P, z: -7.75 });          // Ho Plaza paving

    // ---- gabled parapet roof helper (ridge along x, or z when along='z')
    const gableRoof = (x, y, z, len, span, h, along) => {
      const ry = along === 'z' ? Math.PI / 2 : 0;
      const g = k.sub({ x, y, z, ry });
      k.roof(len - 0.5, span + 0.4, h, C.slate, { parent: g });
      for (const e of [-1, 1]) {
        k.roof(0.35, span + 0.15, h + 0.35, WALL, { parent: g, x: e * (len / 2 - 0.1) });
        k.box(0.3, 0.5, 0.3, TRIM, { parent: g, x: e * (len / 2 - 0.1), y: h + 0.25 });
      }
      return g;
    };
    // pointed-arch window facing local +z; ry turns it to other faces
    const arch = (x, y, z, ry, w, h, color = C.window) => {
      const g = k.sub({ x, y, z, ry });
      const d = w / Math.SQRT2, t = (w + 0.24) / Math.SQRT2;
      k.box(w + 0.24, h, 0.1, TRIM, { parent: g, y: -0.12, z: 0.02, shadow: false });
      k.box(t, t, 0.1, TRIM, { parent: g, y: h - 0.12 - t / 2, z: 0.02, rz: Math.PI / 4, shadow: false }).geometry.translate(0, 0, 0);
      k.box(w, h, 0.12, color, { parent: g, z: 0.05, shadow: false });
      const top = k.box(d, d, 0.12, color, { parent: g, y: h - d / 2, z: 0.05, shadow: false });
      top.rotation.z = Math.PI / 4;
      k.box(0.07, h + w * 0.4, 0.14, TRIM, { parent: g, z: 0.07, shadow: false });
      k.box(w, 0.07, 0.14, TRIM, { parent: g, y: h * 0.62, z: 0.07, shadow: false });
      return g;
    };

    // ---- main block: Memorial Room wing along x
    const MX = -1.5, MZ = -1, MW = 13, MD = 6, MH = P + 6.5;
    k.box(MW, MH, MD, WALL, { x: MX, z: MZ });
    gableRoof(MX, MH, MZ, MW + 0.4, MD, 4, 'x');

    // ---- entrance hall: cross wing along z, great window gable on Ho Plaza
    const EX = 7.5, EZ = -3.25, EW = 5, ED = 11.5, EH = P + 7;
    k.box(EW, EH, ED, WALL, { x: EX, z: EZ });
    gableRoof(EX, EH, EZ, ED + 0.3, EW, 4.4, 'z');

    // ---- the tower, in the corner by the entrance
    const TX = 3.4, TZ = -5.6, TW = 3.2, TH = 15;
    k.box(TW, TH, TW, WALL, { x: TX, z: TZ });
    k.box(TW + 0.3, 0.3, TW + 0.3, TRIM, { x: TX, y: TH, z: TZ });

    // ---- theatre wing at the north end
    k.box(3, P + 4.2, 4.8, WALL, { x: -9.5, z: -1 });
    gableRoof(-9.5, P + 4.2, -1, 5, 3, 2.4, 'z');

    // ---- terrace over the slope
    k.box(13, 0.1, 2.5, C.stone, { x: MX, y: P, z: 3.25 });
  },
};

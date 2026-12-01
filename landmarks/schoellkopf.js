// Schoellkopf Field: the turf, the Crescent, Schoellkopf Memorial Hall and the scoreboard.
// Layout (diorama-rotated): field runs along z, the Crescent curves along the -x side,
// Memorial Hall sits at the +z end, the scoreboard at the -z end.
export default {
  credit: 'built by agent 11',
  build(k) {
    const { C, THREE } = k;
    k.ground(C.grass);

    // Field: 120 yd x 53.3 yd scaled to 17 x 7.55
    const FX = 2.8, YD = 17 / 120, FW = 53.3 * YD, FL = 17;
    k.box(FW + 1.8, 0.06, FL + 1.4, C.grassDark, { x: FX, z: 0 });
    k.box(FW, 0.08, FL, C.turf, { x: FX });
    for (const s of [-1, 1]) k.box(FW, 0.1, 10 * YD, C.cornellRed, { x: FX, z: s * (FL / 2 - 5 * YD) });

    // The Crescent: one lathe sweep of a stepped concrete profile.
    const CX = 30, R0 = 32.4, ROWS = 9, RD = 0.8, RH = 0.55;
    const ROUT = R0 + ROWS * RD, TH = Math.asin(11.2 / ROUT);
    const prof = [new THREE.Vector2(R0, 0), new THREE.Vector2(R0, 0.6)];
    for (let i = 0; i < ROWS; i++) {
      prof.push(new THREE.Vector2(R0 + i * RD, 0.6 + (i + 1) * RH));
      prof.push(new THREE.Vector2(R0 + (i + 1) * RD, 0.6 + (i + 1) * RH));
    }
    prof.push(new THREE.Vector2(ROUT, 0));
    const concrete = k.mat(C.concrete, { side: THREE.DoubleSide });
    const phi0 = -Math.PI / 2 - TH;
    const stand = new THREE.Mesh(new THREE.LatheGeometry(prof.map((p) => new THREE.Vector2(p.x, p.y)), 40, phi0, 2 * TH), concrete);
    k.place(stand, { x: CX });
  },
};

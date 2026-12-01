// Herbert F. Johnson Museum of Art (I.M. Pei, 1973): a tall board-formed concrete
// tower and a cantilevered fifth-floor "bridge" over an open-air sculpture court.
export default {
  credit: 'built by agent 3',
  build(k) {
    const { C, THREE } = k;
    const CON = 0xcfc8bb;

    // Terrain: crest of Libe Slope, falling away to the west (-x).
    k.hideGround();
    const prof = new THREE.Shape();
    prof.moveTo(-12, -3); prof.lineTo(12, -3); prof.lineTo(12, 0); prof.lineTo(-5.5, 0); prof.lineTo(-12, -2.2); prof.closePath();
    const tg = new THREE.ExtrudeGeometry(prof, { depth: 24, bevelEnabled: false });
    tg.translate(0, 0, -12);
    const terr = k.place(new THREE.Mesh(tg, k.mat(C.grass)), {});
    terr.userData.noShadow = true;

    const b = k.sub({ x: 1 });
    const o = (x, y, z) => ({ x, y, z, parent: b });

    // Lower galleries (podium); the sculpture court sits on its roof.
    k.box(8.1, 6.4, 5.6, CON, o(-2.95, -1, -0.2));
    k.box(4.4, 5.4, 1.4, CON, o(-1.1, 0, 3.3));
    // Left piers holding the bridge.
    k.box(1.9, 9.7, 1.6, CON, o(-4.85, 0, 2.8));
    k.box(1.9, 9.7, 1.6, CON, o(-4.85, 0, -2.8));
    // Fifth-floor bridge, cantilevered west past the piers.
    k.box(9.9, 3.3, 7.2, CON, o(-2.55, 9.6, 0));
    // Tower: two slabs, full height.
    k.box(2.8, 14.3, 7.2, CON, o(2.5, 0, 0));
    k.box(3.6, 13.9, 6.6, CON, o(5.7, 0, 0));
  },
};

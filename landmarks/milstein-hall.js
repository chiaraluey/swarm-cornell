export default {
  credit: 'built by agent 4',
  build(k) {
    const { C, THREE } = k;

    // Warm grass base matching the Arts Quad / gorge edge
    k.ground(C.grass);

    // --- Site & University Avenue (+Z = North, -Z = South/Sibley, -X = East/Rand, +X = West/Plaza) ---
    // Concrete plaza under and around Milstein
    k.box(22.6, 0.12, 16.0, C.path, { x: 0, y: 0, z: -2.4, shadow: false });
    // Darker plaza paving right under the cantilever & around the dome
    k.box(13.6, 0.14, 9.2, C.concrete, { x: 2.2, y: 0, z: 0.4, shadow: false });

    // University Avenue asphalt road along the north (+Z) side
    k.box(23.0, 0.1, 3.8, C.granite, { x: 0, y: 0, z: 7.4, shadow: false });
    // Road curbs
    k.box(23.0, 0.16, 0.25, C.concrete, { x: 0, y: 0, z: 5.45, shadow: false });
    k.box(23.0, 0.16, 0.25, C.concrete, { x: 0, y: 0, z: 9.35, shadow: false });
    // North sidewalk
    k.box(23.0, 0.14, 0.9, C.path, { x: 0, y: 0, z: 9.9, shadow: false });
    // Dashed center line
    for (let x = -10.2; x <= 10.2; x += 2.2) {
      k.box(1.1, 0.12, 0.12, C.cream, { x, y: 0, z: 7.4, shadow: false });
    }

    // --- Sibley Hall (South, -Z) ---
    // Limestone main wing
    k.box(14.0, 6.6, 4.8, C.limestone, { x: 2.2, y: 0, z: -8.5 });
    // Cornice band
    k.box(14.4, 0.35, 5.2, C.sandstone, { x: 2.2, y: 6.6, z: -8.5 });
    // Second Empire slate mansard roof (truncated pyramid approximated with sloped base + flat top)
    k.box(13.4, 1.8, 4.2, C.slate, { x: 2.2, y: 6.95, z: -8.5 });
    k.roof(13.6, 4.4, 1.1, C.slate, { x: 2.2, y: 8.75, z: -8.5 });

    // --- Rand Hall (East, -X) ---
    // 3-story red brick industrial building
    k.box(5.0, 8.0, 9.6, C.brick, { x: -8.4, y: 0, z: -1.4 });
    // Limestone parapet cap
    k.box(5.2, 0.3, 9.8, C.limestone, { x: -8.4, y: 8.0, z: -1.4 });

    // --- Concrete Dome (Crit Room) beneath Milstein Plate ---
    const domeGeo = new THREE.SphereGeometry(3.6, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2);
    domeGeo.scale(1.1, 0.92, 1.0);
    const dome = new THREE.Mesh(domeGeo, k.mat(C.concrete, { roughness: 0.78 }));
    k.place(dome, { x: 2.4, y: 0.12, z: 0.2 });

    // Support piers near south side of University Ave (carrying the 50ft cantilever)
    for (const px of [-2.8, 0.8, 4.4, 7.6]) {
      k.box(0.55, 3.4, 0.55, C.concrete, { x: px, y: 0, z: 3.1 });
    }
    // Rear support piers near Sibley passage
    for (const px of [-2.8, 7.6]) {
      k.box(0.55, 3.4, 0.55, C.concrete, { x: px, y: 0, z: -3.2 });
    }

    // --- Milstein Hall Upper Plate (Cantilevered Studio Box) ---
    // Spans x = -4.2..8.8 (w=13.0, center x=2.3), z = -3.8..8.4 (d=12.2, center z=2.3)
    const plateX = 2.3, plateZ = 2.3, plateW = 13.0, plateD = 12.2;
    const soffitY = 3.4;

    // Floor slab / soffit
    k.box(plateW, 0.45, plateD, C.concrete, { x: plateX, y: soffitY, z: plateZ });
    // Glazed studio level
    const glassMat = k.mat(C.glass, { roughness: 0.25, metalness: 0.1, transparent: true, opacity: 0.72 });
    k.box(plateW - 0.16, 2.45, plateD - 0.16, glassMat, { x: plateX, y: soffitY + 0.45, z: plateZ });
    // Roof slab & fascia
    k.box(plateW, 0.45, plateD, C.concrete, { x: plateX, y: soffitY + 2.9, z: plateZ });
    // Sedum green roof
    k.box(plateW - 0.7, 0.12, plateD - 0.7, C.meadow, { x: plateX, y: soffitY + 3.35, z: plateZ, shadow: false });

    // Connectors to Sibley Hall (-Z) and Rand Hall (-X)
    k.box(5.6, 3.35, 2.5, glassMat, { x: 2.0, y: soffitY, z: -5.0 });
    k.box(5.8, 0.4, 2.5, C.concrete, { x: 2.0, y: soffitY, z: -5.0 });
    k.box(5.8, 0.4, 2.5, C.concrete, { x: 2.0, y: soffitY + 2.95, z: -5.0 });

    k.box(1.8, 3.35, 5.4, glassMat, { x: -5.1, y: soffitY, z: -0.4 });
    k.box(1.8, 0.4, 5.6, C.concrete, { x: -5.1, y: soffitY, z: -0.4 });
    k.box(1.8, 0.4, 5.6, C.concrete, { x: -5.1, y: soffitY + 2.95, z: -0.4 });
  },
};

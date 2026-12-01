export default {
  credit: 'built by agent 4',
  build(k) {
    const { C, THREE } = k;

    // Warm grass base matching the Arts Quad / gorge edge
    k.ground(C.grass);

    // Helper: pitched north-facing skylight (wedge shape, glazed north face)
    const skylightFrameGeo = (() => {
      const s = new THREE.Shape();
      s.moveTo(-0.42, 0);
      s.lineTo(0.42, 0);
      s.lineTo(0.42, 0.34);
      s.lineTo(-0.42, 0.08);
      s.closePath();
      const g = new THREE.ExtrudeGeometry(s, { depth: 0.9, bevelEnabled: false });
      g.translate(0, 0, -0.45);
      g.rotateY(-Math.PI / 2); // ridge along X, tall glass face toward +Z (North)
      return g;
    })();
    const skylightGlassGeo = new THREE.BoxGeometry(0.82, 0.24, 0.06);

    const glassMat = k.mat(C.glass, { roughness: 0.2, metalness: 0.1, transparent: true, opacity: 0.58 });
    const skylightGlassMat = k.mat(C.glass, { roughness: 0.2, metalness: 0.12 });
    const mullionMat = k.mat(C.window, { roughness: 0.65 });
    const steelMat = k.mat(C.white, { roughness: 0.55 });
    const concreteMat = k.mat(C.concrete, { roughness: 0.8 });
    const soffitMat = k.mat(0xd4d0c8, { roughness: 0.72 });

    // --- Site & University Avenue (+Z = North, -Z = South/Sibley, -X = East/Rand, +X = West/Plaza) ---
    k.box(22.8, 0.12, 16.0, C.path, { x: 0, y: 0, z: -2.4, shadow: false });
    k.box(14.8, 0.14, 9.2, C.concrete, { x: 2.3, y: 0, z: 0.5, shadow: false });

    // University Avenue asphalt road along the north (+Z) side
    k.box(23.0, 0.1, 3.8, C.granite, { x: 0, y: 0, z: 7.4, shadow: false });
    k.box(23.0, 0.16, 0.24, C.concrete, { x: 0, y: 0, z: 5.45, shadow: false });
    k.box(23.0, 0.16, 0.24, C.concrete, { x: 0, y: 0, z: 9.35, shadow: false });
    k.box(23.0, 0.14, 0.9, C.path, { x: 0, y: 0, z: 9.9, shadow: false });
    for (let x = -10.2; x <= 10.2; x += 2.2) {
      k.box(1.1, 0.12, 0.12, C.cream, { x, y: 0, z: 7.4, shadow: false });
    }

    // --- Sibley Hall (South, -Z) ---
    k.box(14.4, 6.6, 4.8, C.limestone, { x: 2.2, y: 0, z: -8.6 });
    k.box(14.8, 0.35, 5.2, C.sandstone, { x: 2.2, y: 6.6, z: -8.6 });
    k.box(13.8, 1.8, 4.2, C.slate, { x: 2.2, y: 6.95, z: -8.6 });
    k.roof(14.0, 4.4, 1.1, C.slate, { x: 2.2, y: 8.75, z: -8.6 });

    // --- Rand Hall (East, -X) ---
    k.box(5.0, 8.0, 9.6, C.brick, { x: -8.5, y: 0, z: -1.4 });
    k.box(5.2, 0.3, 9.8, C.limestone, { x: -8.5, y: 8.0, z: -1.4 });

    // --- Concrete Dome (Crit Room) & Lower Level beneath Milstein Plate ---
    const soffitY = 3.8;
    const domeMat = k.mat(0xdad4c8, { roughness: 0.72, flatShading: false });
    const domeX = 5.0, domeZ = 1.6;

    // Subtle sunken crit-room concrete plinth & plaza curb around dome
    k.cyl(4.1, 4.2, 0.22, C.stone, { x: domeX, y: 0.08, z: domeZ, seg: 32, shadow: false });

    // Smooth poured-in-place concrete dome ("the blob under the box")
    const domeGeo = new THREE.SphereGeometry(3.5, 32, 18, 0, Math.PI * 2, 0, Math.PI / 2);
    domeGeo.scale(1.12, 1.02, 1.0);
    const dome = new THREE.Mesh(domeGeo, domeMat);
    k.place(dome, { x: domeX, y: 0.22, z: domeZ });

    // Stepped OMA auditorium ribs climbing the outer west/south slope of the dome
    for (let i = 0; i < 4; i++) {
      const r = 3.62 - i * 0.34;
      const yStep = 0.45 + i * 0.46;
      const arc = new THREE.Mesh(
        new THREE.TorusGeometry(r, 0.09, 6, 20, Math.PI * 0.55),
        k.mat(C.stone, { roughness: 0.8 })
      );
      arc.rotation.x = Math.PI / 2;
      arc.rotation.z = -Math.PI * 0.15;
      k.place(arc, { x: domeX, y: yStep, z: domeZ, shadow: false });
    }

    // Sculpted concrete crit-room entry portal facing +X (Arts Quad / West approach)
    k.box(0.8, 2.0, 2.1, domeMat, { x: domeX + 3.75, y: 0.22, z: domeZ });
    k.box(0.22, 1.72, 1.48, C.window, { x: domeX + 4.12, y: 0.22, z: domeZ, shadow: false });
    // Concrete entry steps leading up from west plaza
    for (let s = 0; s < 3; s++) {
      k.box(0.32, 0.12 + s * 0.08, 2.5, C.concrete, { x: domeX + 4.72 - s * 0.28, y: 0.08, z: domeZ, shadow: false });
    }

    // Lower-level glazed enclosure along the north edge of the dome (tucked under the cantilever)
    const lowerGlassZ = 4.55;
    k.box(7.2, soffitY - 0.15, 0.12, glassMat, { x: 1.4, y: 0.14, z: lowerGlassZ, shadow: false });
    for (let i = 0; i <= 5; i++) {
      k.box(0.08, soffitY - 0.14, 0.16, mullionMat, { x: -2.2 + i * 1.44, y: 0.14, z: lowerGlassZ, shadow: false });
    }
    // Lower-level concrete gallery core wall on the east/south side of the dome
    k.box(4.6, soffitY - 0.14, 5.2, concreteMat, { x: -1.4, y: 0.14, z: 0.8 });
    // Glazed gallery display window facing the Sibley passage
    k.box(3.4, 2.2, 0.12, glassMat, { x: -1.4, y: 0.6, z: -1.82, shadow: false });
    // Covered Sibley-Milstein passage entrance doors (glass vestibule)
    k.box(3.2, 2.6, 0.18, glassMat, { x: 2.2, y: 0.14, z: -3.55, shadow: false });
    for (const dx of [0.65, 1.68, 2.72, 3.75]) {
      k.box(0.08, 2.6, 0.22, mullionMat, { x: dx, y: 0.14, z: -3.55, shadow: false });
    }

    // Sleek round architectural columns carrying the cantilevered plate (placed back from the road!)
    for (const [px, pz] of [[-3.6, 3.8], [-0.4, 3.8], [8.8, 3.6], [-3.6, -2.8], [8.8, -2.8]]) {
      k.cyl(0.24, 0.26, soffitY, concreteMat, { x: px, y: 0, z: pz, seg: 12 });
    }

    // --- Milstein Hall Upper Plate (Long Low Cantilevered Studio Box) ---
    // Spans x = -4.6..9.6 (w=14.2, center x=2.5), z = -3.6..8.2 (d=11.8, center z=2.3)
    const plateX = 2.5, plateZ = 2.3, plateW = 14.2, plateD = 11.8;
    const floorH = 0.42, studioH = 2.35, roofH = 0.4;
    const studioY = soffitY + floorH;
    const roofY = studioY + studioH;

    // Floor slab & coffered aluminum soffit underside
    k.box(plateW, floorH, plateD, concreteMat, { x: plateX, y: soffitY, z: plateZ });
    // Coffered soffit ribs under the cantilevered overhang
    for (let rx = -3.8; rx <= 8.8; rx += 1.8) {
      k.box(0.14, 0.08, plateD - 0.4, soffitMat, { x: rx, y: soffitY - 0.06, z: plateZ, shadow: false });
    }
    for (let rz = -3.0; rz <= 7.6; rz += 1.75) {
      k.box(plateW - 0.4, 0.08, 0.14, soffitMat, { x: plateX, y: soffitY - 0.06, z: rz, shadow: false });
    }

    // Interior studio floor deck (warm light concrete inside the glass)
    k.box(plateW - 0.4, 0.06, plateD - 0.4, C.paper, { x: plateX, y: studioY, z: plateZ, shadow: false });

    // Exposed OMA/TYLin hybrid steel trusses inside the glazed studio (visible through curtain wall!)
    // Five longitudinal trusses spanning north-south over the cantilever
    const trussXs = [-3.2, -0.4, 2.5, 5.4, 8.2];
    const diagLen = Math.hypot(2.2, studioH - 0.25);
    const diagAngle = Math.atan2(studioH - 0.25, 2.2);
    for (const tx of trussXs) {
      // Top & bottom chords
      k.box(0.14, 0.14, plateD - 0.6, steelMat, { x: tx, y: studioY + 0.04, z: plateZ, shadow: false });
      k.box(0.14, 0.14, plateD - 0.6, steelMat, { x: tx, y: roofY - 0.18, z: plateZ, shadow: false });
      // Vertical posts & angled diagonals (hybrid Vierendeel + Warren truss)
      for (let i = 0; i < 5; i++) {
        const z0 = -2.6 + i * 2.2;
        k.box(0.12, studioH - 0.1, 0.12, steelMat, { x: tx, y: studioY + 0.05, z: z0, shadow: false });
        if (i < 4) {
          const d = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.11, diagLen), steelMat);
          d.userData.noShadow = true;
          const dir = i % 2 === 0 ? 1 : -1;
          k.place(d, { x: tx, y: studioY + studioH * 0.5, z: z0 + 1.1, rx: dir * diagAngle });
        }
      }
    }

    // Interior architecture studio desks & tiny white foam-core models visible through the glass
    const deskMat = k.mat(C.wood, { roughness: 0.85 });
    for (const rowZ of [-1.2, 1.4, 4.0, 6.2]) {
      for (const colX of [-1.8, 1.0, 3.9, 6.8]) {
        k.box(1.5, 0.36, 0.72, deskMat, { x: colX, y: studioY + 0.06, z: rowZ, shadow: false });
        // Tiny white architectural model on desk
        k.box(0.45, 0.22, 0.32, C.white, { x: colX - 0.25, y: studioY + 0.42, z: rowZ, shadow: false });
      }
    }

    // Glazed curtain wall shell
    k.box(plateW - 0.12, studioH, plateD - 0.12, glassMat, { x: plateX, y: studioY, z: plateZ, shadow: false });

    // Crisp curtain wall mullion grid on all 4 facades
    const xMin = plateX - plateW / 2, xMax = plateX + plateW / 2;
    const zMin = plateZ - plateD / 2, zMax = plateZ + plateD / 2;
    const colsX = 12;
    for (let i = 0; i <= colsX; i++) {
      const mx = xMin + (plateW * i) / colsX;
      k.box(0.08, studioH, 0.12, mullionMat, { x: mx, y: studioY, z: zMax - 0.02, shadow: false });
      k.box(0.08, studioH, 0.12, mullionMat, { x: mx, y: studioY, z: zMin + 0.02, shadow: false });
    }
    const colsZ = 10;
    for (let i = 1; i < colsZ; i++) {
      const mz = zMin + (plateD * i) / colsZ;
      k.box(0.12, studioH, 0.08, mullionMat, { x: xMax - 0.02, y: studioY, z: mz, shadow: false });
      k.box(0.12, studioH, 0.08, mullionMat, { x: xMin + 0.02, y: studioY, z: mz, shadow: false });
    }
    // Horizontal mid-transom around all 4 facades
    const transomY = studioY + studioH * 0.56;
    k.box(plateW + 0.02, 0.07, 0.1, mullionMat, { x: plateX, y: transomY, z: zMax - 0.01, shadow: false });
    k.box(plateW + 0.02, 0.07, 0.1, mullionMat, { x: plateX, y: transomY, z: zMin + 0.01, shadow: false });
    k.box(0.1, 0.07, plateD + 0.02, mullionMat, { x: xMax - 0.01, y: transomY, z: plateZ, shadow: false });
    k.box(0.1, 0.07, plateD + 0.02, mullionMat, { x: xMin + 0.01, y: transomY, z: plateZ, shadow: false });

    // Roof slab & sleek parapet fascia
    k.box(plateW, roofH, plateD, concreteMat, { x: plateX, y: roofY, z: plateZ });
    // Thin dark metal coping trim around top perimeter
    const copingY = roofY + roofH;
    k.box(plateW + 0.06, 0.08, 0.18, mullionMat, { x: plateX, y: copingY, z: zMax - 0.08, shadow: false });
    k.box(plateW + 0.06, 0.08, 0.18, mullionMat, { x: plateX, y: copingY, z: zMin + 0.08, shadow: false });
    k.box(0.18, 0.08, plateD + 0.06, mullionMat, { x: xMax - 0.08, y: copingY, z: plateZ, shadow: false });
    k.box(0.18, 0.08, plateD + 0.06, mullionMat, { x: xMin + 0.08, y: copingY, z: plateZ, shadow: false });

    // Sedum green roof with subtle tonal patches
    k.box(plateW - 0.55, 0.1, plateD - 0.55, C.meadow, { x: plateX, y: copingY, z: plateZ, shadow: false });
    k.box(4.2, 0.12, 3.6, C.grass, { x: -1.4, y: copingY, z: 4.5, shadow: false });
    k.box(5.0, 0.12, 3.2, C.grassDark, { x: 5.6, y: copingY, z: 0.4, shadow: false });
    k.box(3.8, 0.12, 3.4, C.grass, { x: 4.8, y: copingY, z: 5.2, shadow: false });

    // Iconic OMA grid of north-facing pitched skylights (6 x 5 = 30 skylights!)
    for (let r = 0; r < 5; r++) {
      const sz = -2.2 + r * 2.15;
      for (let c = 0; c < 6; c++) {
        const sx = -3.0 + c * 2.18;
        // Leave a tiny irregular gap on one corner like the real roof cluster
        if (r === 0 && c === 5) continue;
        const body = new THREE.Mesh(skylightFrameGeo, concreteMat);
        k.place(body, { x: sx, y: copingY + 0.08, z: sz });
        const pane = new THREE.Mesh(skylightGlassGeo, skylightGlassMat);
        pane.userData.noShadow = true;
        k.place(pane, { x: sx, y: copingY + 0.24, z: sz + 0.43 });
      }
    }

    // Glazed connectors to Sibley Hall (-Z) and Rand Hall (-X)
    k.box(5.8, studioH, 2.7, glassMat, { x: 2.0, y: studioY, z: -4.9, shadow: false });
    k.box(6.0, floorH, 2.8, concreteMat, { x: 2.0, y: soffitY, z: -4.9 });
    k.box(6.0, roofH, 2.8, concreteMat, { x: 2.0, y: roofY, z: -4.9 });
    k.box(5.4, 0.1, 2.2, C.meadow, { x: 2.0, y: copingY, z: -4.9, shadow: false });

    k.box(1.7, studioH, 5.4, glassMat, { x: -5.3, y: studioY, z: -0.4, shadow: false });
    k.box(1.8, floorH, 5.6, concreteMat, { x: -5.3, y: soffitY, z: -0.4 });
    k.box(1.8, roofH, 5.6, concreteMat, { x: -5.3, y: roofY, z: -0.4 });
    k.box(1.4, 0.1, 5.0, C.meadow, { x: -5.3, y: copingY, z: -0.4, shadow: false });
  },
};

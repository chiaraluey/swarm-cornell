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

    // --- Sibley Hall (South, -Z): 19th-century Second Empire limestone wing ---
    const sibX = 2.2, sibZ = -8.2, sibW = 14.4, sibD = 4.6;
    // Rusticated stone base
    k.box(sibW + 0.28, 1.05, sibD + 0.28, C.stone, { x: sibX, y: 0, z: sibZ });
    // Main limestone body
    k.box(sibW, 5.55, sibD, C.limestone, { x: sibX, y: 1.05, z: sibZ });
    // Sandstone stringcourse & cornice
    k.box(sibW + 0.2, 0.2, sibD + 0.2, C.sandstone, { x: sibX, y: 3.7, z: sibZ, shadow: false });
    k.box(sibW + 0.45, 0.36, sibD + 0.45, C.sandstone, { x: sibX, y: 6.6, z: sibZ });

    // Projecting south Arts Quad entry bay (-Z) with pediment, upper windows & stone steps
    k.box(4.2, 6.6, 0.42, C.limestone, { x: sibX, y: 0, z: sibZ - sibD / 2 - 0.16 });
    k.roof(0.55, 4.4, 1.15, C.sandstone, { x: sibX, y: 6.95, z: sibZ - sibD / 2 - 0.14, ry: Math.PI / 2 });
    k.box(1.5, 2.1, 0.25, C.wood, { x: sibX, y: 0.35, z: sibZ - sibD / 2 - 0.32, shadow: false });
    k.box(2.8, 0.35, 0.65, C.stone, { x: sibX, y: 0, z: sibZ - sibD / 2 - 0.55, shadow: false });
    k.box(2.2, 0.12, 0.5, C.path, { x: sibX, y: 0, z: -11.15, shadow: false });
    // Second-floor windows on the projecting Arts Quad pavilion
    for (const wx of [-1.25, 0, 1.25]) {
      k.box(0.68, 1.45, 0.12, C.window, { x: sibX + wx, y: 4.1, z: sibZ - sibD / 2 - 0.42, shadow: false });
    }

    // Sibley Hall tall windows on all four facades
    k.windows({ x: sibX, y: 0, z: sibZ, w: sibW, d: sibD, face: 'front', rows: 2, cols: 7, ww: 0.72, wh: 1.45, gapY: 2.55, y0: 1.55 });
    k.windows({ x: sibX, y: 0, z: sibZ, w: sibW, d: sibD, face: 'back', rows: 2, cols: 7, ww: 0.72, wh: 1.45, gapY: 2.55, y0: 1.55 });
    k.windows({ x: sibX, y: 0, z: sibZ, w: sibW, d: sibD, face: 'right', rows: 2, cols: 2, ww: 0.75, wh: 1.45, gapY: 2.55, y0: 1.55 });
    k.windows({ x: sibX, y: 0, z: sibZ, w: sibW, d: sibD, face: 'left', rows: 2, cols: 2, ww: 0.75, wh: 1.45, gapY: 2.55, y0: 1.55 });

    // Sloped Second Empire slate mansard roof
    const mansardGeo = new THREE.CylinderGeometry(1, 1.14, 2.0, 4, 1);
    mansardGeo.rotateY(Math.PI / 4);
    mansardGeo.translate(0, 1.0, 0);
    mansardGeo.scale(sibW * 0.63, 1, sibD * 0.62);
    const mansard = new THREE.Mesh(mansardGeo, k.mat(C.slate, { roughness: 0.85 }));
    k.place(mansard, { x: sibX, y: 6.96, z: sibZ });
    // Slate mansard cresting cap
    k.box(sibW - 1.5, 0.18, sibD - 1.4, C.granite, { x: sibX, y: 8.95, z: sibZ, shadow: false });

    // Dormer windows along north (+Z) and south (-Z) mansard slopes
    for (const dx of [-4.6, -2.2, 0.2, 2.6, 5.0]) {
      for (const side of [1, -1]) {
        const dz = sibZ + side * 1.98;
        k.box(0.86, 1.05, 0.55, C.limestone, { x: sibX + dx, y: 7.25, z: dz, shadow: false });
        k.box(0.52, 0.72, 0.62, C.window, { x: sibX + dx, y: 7.36, z: dz, shadow: false });
        k.roof(0.98, 0.68, 0.36, C.slate, { x: sibX + dx, y: 8.3, z: dz, shadow: false });
      }
    }

    // Iconic Sibley Dome cupola accent on the west (+X) end of Sibley
    const cupX = sibX + 5.1, cupZ = sibZ;
    k.cyl(1.45, 1.55, 1.1, C.limestone, { x: cupX, y: 8.9, z: cupZ, seg: 12 });
    k.sphere(1.45, C.copper, { x: cupX, y: 10.0, z: cupZ, dome: true, seg: 16 });
    k.cyl(0.28, 0.32, 0.55, C.limestone, { x: cupX, y: 11.35, z: cupZ, seg: 8 });
    k.cone(0.34, 0.45, C.copper, { x: cupX, y: 11.9, z: cupZ, seg: 8 });

    // --- Rand Hall (East, -X): 3-story early-20th-century industrial red-brick hall ---
    const randX = -8.5, randZ = -1.4, randW = 5.0, randD = 9.6;
    // Stone foundation
    k.box(randW + 0.22, 0.95, randD + 0.22, C.stone, { x: randX, y: 0, z: randZ });
    // Main brick volume
    k.box(randW, 7.05, randD, C.brick, { x: randX, y: 0.95, z: randZ });
    // Brick pilasters dividing industrial bays
    for (const pz of [-5.8, -3.6, -1.4, 0.8, 3.0]) {
      k.box(randW + 0.24, 7.05, 0.36, C.brickDark, { x: randX, y: 0.95, z: pz, shadow: false });
    }
    // Limestone stringcourse & parapet cap
    k.box(randW + 0.26, 0.18, randD + 0.26, C.limestone, { x: randX, y: 5.55, z: randZ, shadow: false });
    k.box(randW + 0.36, 0.34, randD + 0.36, C.limestone, { x: randX, y: 8.0, z: randZ });
    // Recessed tar/gravel roof & industrial rooftop skylight monitor
    k.box(randW - 0.5, 0.12, randD - 0.5, C.granite, { x: randX, y: 8.26, z: randZ, shadow: false });
    k.box(2.1, 0.85, 5.2, C.slate, { x: randX, y: 8.34, z: randZ - 0.4 });
    k.box(2.2, 0.45, 4.4, glassMat, { x: randX, y: 8.52, z: randZ - 0.4, shadow: false });
    k.box(1.1, 1.35, 1.1, C.brickDark, { x: randX - 0.8, y: 8.34, z: randZ + 3.0 });

    // Large industrial multi-pane studio windows on Rand Hall
    k.windows({ x: randX, y: 0, z: randZ, w: randW, d: randD, face: 'front', rows: 3, cols: 2, ww: 1.35, wh: 1.35, gapY: 2.15, y0: 1.3 });
    k.windows({ x: randX, y: 0, z: randZ, w: randW, d: randD, face: 'back', rows: 3, cols: 2, ww: 1.35, wh: 1.35, gapY: 2.15, y0: 1.3 });
    k.windows({ x: randX, y: 0, z: randZ, w: randW, d: randD, face: 'left', rows: 3, cols: 4, ww: 1.35, wh: 1.35, gapY: 2.15, y0: 1.3 });
    k.windows({ x: randX, y: 0, z: randZ, w: randW, d: randD, face: 'right', rows: 3, cols: 4, ww: 1.35, wh: 1.35, gapY: 2.15, y0: 1.3 });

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
    for (const mz of [-4.2, -5.0, -5.8]) {
      k.box(0.08, studioH, 0.08, mullionMat, { x: 4.9, y: studioY, z: mz, shadow: false });
      k.box(0.08, studioH, 0.08, mullionMat, { x: -0.9, y: studioY, z: mz, shadow: false });
    }

    k.box(1.7, studioH, 5.4, glassMat, { x: -5.3, y: studioY, z: -0.4, shadow: false });
    k.box(1.8, floorH, 5.6, concreteMat, { x: -5.3, y: soffitY, z: -0.4 });
    k.box(1.8, roofH, 5.6, concreteMat, { x: -5.3, y: roofY, z: -0.4 });
    k.box(1.4, 0.1, 5.0, C.meadow, { x: -5.3, y: copingY, z: -0.4, shadow: false });
    for (const mx of [-4.8, -5.6]) {
      k.box(0.08, studioH, 0.08, mullionMat, { x: mx, y: studioY, z: 2.3, shadow: false });
      k.box(0.08, studioH, 0.08, mullionMat, { x: mx, y: studioY, z: -3.1, shadow: false });
    }

    // --- Streetscape: Crosswalk, Lamp Posts, Benches, Bike Rack & Flag ---
    // Crosswalk on University Avenue near the west plaza
    for (let cz = 5.95; cz <= 8.85; cz += 0.58) {
      k.box(1.15, 0.12, 0.28, C.cream, { x: 9.8, y: 0, z: cz, shadow: false });
    }

    // Low stone wall along the north gorge-side verge
    k.box(22.6, 0.38, 0.28, C.stone, { x: 0, y: 0, z: 10.45 });

    // Campus lamp posts
    const lamp = (x, z) => {
      k.cyl(0.05, 0.07, 1.9, C.black, { x, y: 0.12, z, seg: 6, shadow: false });
      k.sphere(0.15, C.cream, { x, y: 2.08, z, seg: 8, shadow: false });
    };
    for (const [lx, lz] of [[-8.6, 5.15], [-3.0, 5.15], [9.2, 5.15], [-5.2, 9.85], [5.8, 9.85], [10.4, -2.4]]) {
      lamp(lx, lz);
    }

    // Wooden campus benches on the west plaza & north sidewalk
    const bench = (x, z, ry = 0) => {
      const g = k.sub({ x, y: 0.12, z, ry });
      k.box(1.35, 0.1, 0.42, C.wood, { y: 0.28, parent: g, shadow: false });
      k.box(1.35, 0.26, 0.08, C.wood, { y: 0.36, z: -0.17, parent: g, shadow: false });
      k.box(0.12, 0.28, 0.36, C.granite, { x: -0.5, y: 0, parent: g, shadow: false });
      k.box(0.12, 0.28, 0.36, C.granite, { x: 0.5, y: 0, parent: g, shadow: false });
    };
    bench(10.5, -0.8, Math.PI / 2);
    bench(10.5, -4.4, Math.PI / 2);
    bench(2.2, 9.95, 0);

    // Bike rack tucked under the covered Sibley-Milstein passage
    k.box(2.2, 0.08, 0.5, C.granite, { x: 6.4, y: 0.12, z: -4.9, shadow: false });
    for (let i = 0; i < 4; i++) {
      const bx = 5.65 + i * 0.5;
      k.box(0.06, 0.42, 0.44, C.black, { x: bx, y: 0.16, z: -4.9, shadow: false });
      if (i < 3) {
        const bikeCol = [C.cornellRed, C.waterDeep, C.gold][i];
        k.box(0.08, 0.36, 0.72, bikeCol, { x: bx + 0.14, y: 0.22, z: -4.9, shadow: false });
      }
    }

    // Gentle animated Cornell banner/flag near Sibley-Milstein Arts Quad approach
    k.cyl(0.05, 0.07, 4.4, C.stone, { x: 10.2, y: 0.12, z: -6.2, seg: 8 });
    const flagPivot = k.sub({ x: 10.2, y: 4.15, z: -6.2 });
    k.box(1.05, 0.56, 0.05, C.cornellRed, { x: 0.52, y: -0.25, parent: flagPivot, shadow: false });
    k.box(0.24, 0.24, 0.07, C.white, { x: 0.4, y: -0.08, parent: flagPivot, shadow: false });
    k.tick((t) => {
      flagPivot.rotation.y = Math.sin(t * 2.1) * 0.28 + 0.35;
    });

    // --- Animated Vehicles on University Avenue (gliding under the 50ft cantilever!) ---
    // Miniature Cornell TCAT-style transit bus in the south lane (z = 6.5, right under the cantilever)
    const bus = k.sub({ x: 1.8, y: 0.12, z: 6.45 });
    k.box(2.7, 0.96, 0.96, C.white, { y: 0.18, parent: bus });
    k.box(2.74, 0.18, 0.98, C.cornellRed, { y: 0.34, parent: bus, shadow: false });
    k.box(2.45, 0.34, 1.0, C.window, { y: 0.64, parent: bus, shadow: false });
    for (const wx of [-0.82, 0.82]) {
      k.cyl(0.18, 0.18, 1.04, C.black, { x: wx, y: 0.18, z: -0.52, rx: Math.PI / 2, seg: 10, parent: bus, shadow: false });
    }

    // Miniature passing car in the north lane (z = 8.35)
    const car = k.sub({ x: -5.4, y: 0.12, z: 8.35 });
    k.box(1.45, 0.38, 0.74, C.slate, { y: 0.14, parent: car });
    k.box(0.82, 0.3, 0.66, C.glass, { x: 0.06, y: 0.5, parent: car, shadow: false });
    for (const wx of [-0.44, 0.44]) {
      k.cyl(0.14, 0.14, 0.78, C.black, { x: wx, y: 0.14, z: -0.39, rx: Math.PI / 2, seg: 8, parent: car, shadow: false });
    }

    // Smooth looping travel along University Ave; at STILL t=2, bus sits right under the cantilever!
    k.tick((t) => {
      const span = 19.6;
      const busPos = (((t * 1.15 + 9.3) % span) + span) % span - span / 2;
      bus.position.x = busPos;
      const carPos = span / 2 - ((((t * 1.45 + 12.3) % span) + span) % span);
      car.position.x = carPos;
    });

    // --- Miniature Cornell AAP Architecture Students ---
    const person = (x, z, coat, tube = false) => {
      k.cyl(0.11, 0.14, 0.52, coat, { x, y: 0.14, z, seg: 8, shadow: false });
      k.sphere(0.11, C.sandstone, { x, y: 0.76, z, seg: 8, shadow: false });
      if (tube) {
        // Tiny white rolled-up architecture drawing tube!
        k.cyl(0.03, 0.03, 0.42, C.white, { x: x + 0.15, y: 0.42, z, rz: 0.45, seg: 6, shadow: false });
      }
    };
    person(9.9, 1.3, C.cornellRed, true);
    person(10.35, 2.05, C.slate, false);
    person(9.8, 4.9, C.waterDeep, true);
    person(4.2, 4.9, C.treeDark, false);
    person(-3.8, 9.9, C.roofRed, false);
    person(6.8, 9.85, C.wood, true);
    person(7.8, -4.4, C.gold, false);
    person(9.8, -3.2, C.slate, true);
    person(1.6, -11.1, C.cornellRed, false);

    // --- Cornell Foliage: Gorge-edge trees (+Z) & Arts Quad accents ---
    // North verge along Fall Creek Gorge edge (kept strictly inside [-11.5, 11.5])
    k.tree(-9.6, 10.45, { s: 0.65, color: C.treeGold });
    k.tree(-6.4, 10.45, { s: 0.65, color: C.tree, kind: 'pine' });
    k.tree(-1.4, 10.45, { s: 0.65, color: C.treeAutumn });
    k.tree(3.8, 10.45, { s: 0.66, color: C.tree });
    k.tree(8.4, 10.45, { s: 0.65, color: C.treeGold });
    // West / Arts Quad perimeter trees (framing Sibley & Rand)
    k.tree(-9.6, -8.8, { s: 0.88, color: C.treeAutumn });
    k.tree(-6.8, -9.6, { s: 0.8, color: C.treeDark, kind: 'pine' });
    k.tree(10.0, -9.4, { s: 0.8, color: C.treeGold });
  },
};

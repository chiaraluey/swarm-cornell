// The building kit every landmark gets. See AGENTS.md.
export const C = {
  paper: 0xf3efe7, path: 0xe4ddd0, wood: 0x8a6f55, unbuilt: 0xdcd5c7, stake: 0x9b8f7e,
  grass: 0xb4c49a, grassDark: 0x9cb183, meadow: 0xc7d0a2,
  limestone: 0xdcd1bd, sandstone: 0xd2b48c, stone: 0xb9b2a6, granite: 0x8f8a83, concrete: 0xc9c4ba,
  brick: 0xb0705a, brickDark: 0x8c5444, slate: 0x66717a, copper: 0x7fae9c, roofRed: 0x9e5a48,
  glass: 0xa7c0cb, window: 0x4a5560, white: 0xf4f1ea, cream: 0xefe6d2,
  water: 0x86aebf, waterDeep: 0x6f97a8, foam: 0xeef3f2,
  tree: 0x7e9967, treeDark: 0x5e7a52, treeAutumn: 0xc98b4e, treeGold: 0xd9b25e, trunk: 0x7a5c45,
  cornellRed: 0xb31b1b, gold: 0xc9a24a, black: 0x2b2a27, track: 0xb5654f, turf: 0x7fa35f,
};

export function makeKit(THREE, group, onTick, PLOT) {
  const mats = new Map();
  const mat = (color, o = {}) => {
    const key = color + JSON.stringify(o);
    if (!mats.has(key)) mats.set(key, new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, flatShading: true, ...o }));
    return mats.get(key);
  };
  const place = (m, o = {}) => {
    m.position.set(o.x || 0, o.y || 0, o.z || 0);
    if (o.rx) m.rotation.x = o.rx;
    if (o.ry) m.rotation.y = o.ry;
    if (o.rz) m.rotation.z = o.rz;
    if (o.shadow === false) m.userData.noShadow = true;
    (o.parent || group).add(m);
    return m;
  };
  const colorOf = (c) => (typeof c === 'number' || typeof c === 'string' ? mat(c) : c);
  const kit = {
    THREE, group, C, PLOT, HALF: PLOT / 2, mat, place,
    // Box whose BOTTOM sits at y.
    box(w, h, d, color, o = {}) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), colorOf(color));
      m.geometry.translate(0, h / 2, 0);
      return place(m, o);
    },
    // Cylinder whose bottom sits at y.
    cyl(rTop, rBot, h, color, o = {}) {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, o.seg || 16, 1, !!o.open), colorOf(color));
      m.geometry.translate(0, h / 2, 0);
      return place(m, o);
    },
    cone(r, h, color, o = {}) { return kit.cyl(0, r, h, color, o); },
    sphere(r, color, o = {}) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(r, o.seg || 16, Math.max(6, (o.seg || 16) >> 1), 0, Math.PI * 2, 0, o.dome ? Math.PI / 2 : Math.PI), colorOf(color));
      return place(m, o);
    },
    // Gable roof: ridge runs along x. Bottom at y.
    roof(w, d, h, color, o = {}) {
      const s = new THREE.Shape();
      s.moveTo(-d / 2, 0); s.lineTo(d / 2, 0); s.lineTo(0, h); s.closePath();
      const g = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false });
      g.translate(0, 0, -w / 2); g.rotateY(Math.PI / 2);
      return place(new THREE.Mesh(g, colorOf(color)), o);
    },
    // Hip/pyramid roof. Bottom at y.
    pyramid(w, d, h, color, o = {}) {
      const g = new THREE.ConeGeometry(Math.SQRT1_2, 1, 4, 1); g.rotateY(Math.PI / 4); g.translate(0, 0.5, 0);
      g.scale(w, h, d);
      return place(new THREE.Mesh(g, colorOf(color)), o);
    },
    // Rows of dark window panes on one face of a box. face: 'front'(+z) | 'back' | 'left'(-x) | 'right'.
    windows(o) {
      const { x = 0, y = 0, z = 0, w, d, face = 'front', rows = 1, cols = 4, ww = 0.6, wh = 1, gapY = 2.2, y0 = 1, color = C.window } = o;
      const g = new THREE.Group();
      const span = face === 'front' || face === 'back' ? w : d;
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const u = -span / 2 + span * (c + 0.5) / cols;
        const pane = new THREE.Mesh(new THREE.BoxGeometry(ww, wh, 0.12), mat(color));
        pane.userData.noShadow = true;
        const yy = y + y0 + r * gapY + wh / 2;
        if (face === 'front') pane.position.set(x + u, yy, z + d / 2 + 0.03);
        if (face === 'back') pane.position.set(x + u, yy, z - d / 2 - 0.03);
        if (face === 'left') { pane.position.set(x - w / 2 - 0.03, yy, z + u); pane.rotation.y = Math.PI / 2; }
        if (face === 'right') { pane.position.set(x + w / 2 + 0.03, yy, z + u); pane.rotation.y = Math.PI / 2; }
        g.add(pane);
      }
      return place(g, { parent: o.parent });
    },
    tree(x, z, o = {}) {
      const s = o.s || 1, g = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18 * s, 0.25 * s, 1.4 * s, 6), mat(C.trunk));
      trunk.position.y = 0.7 * s; g.add(trunk);
      const leaf = mat(o.color ?? C.tree);
      if (o.kind === 'pine') {
        for (let i = 0; i < 3; i++) {
          const c = new THREE.Mesh(new THREE.ConeGeometry((1.3 - i * 0.3) * s, 1.8 * s, 7), leaf);
          c.position.y = (1.6 + i * 0.9) * s; g.add(c);
        }
      } else {
        const b = new THREE.Mesh(new THREE.IcosahedronGeometry(1.25 * s, 0), leaf);
        b.position.y = 2.2 * s; b.rotation.set(x, z, 0); g.add(b);
      }
      return place(g, { x, z, y: o.y || 0, parent: o.parent });
    },
    // Flat water surface at height y with a gentle shimmer.
    water(w, d, o = {}) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.3, d), mat(o.color ?? C.water, { roughness: 0.25, metalness: 0.1, transparent: true, opacity: 0.92 }));
      m.userData.noShadow = true;
      place(m, o);
      const y0 = m.position.y;
      onTick((t) => { m.position.y = y0 + Math.sin(t * 1.3 + (o.x || 0)) * 0.04; });
      return m;
    },
    group: group,
    sub(o = {}) { return place(new THREE.Group(), o); },
    tick: onTick,
    // Ground: by default the plot gets a grass slab from y=-3 to y=0.
    ground(color) { kit._groundColor = color; },
    hideGround() { kit._groundHidden = true; },
    _groundColor: C.grass,
    _addGround() {
      const m = new THREE.Mesh(new THREE.BoxGeometry(PLOT, 3, PLOT), mat(kit._groundColor));
      m.position.y = -1.5; m.userData.noShadow = true; group.add(m);
    },
  };
  return kit;
}

import * as THREE from 'three';
import { OrbitControls } from './vendor/OrbitControls.js';
import { PLOT, GAP, PLOTS } from './landmarks/plots.js';
import { makeKit, C } from './kit.js';

const q = new URLSearchParams(location.search);
const STILL = q.has('still');
const ONLY = q.get('only');
if (STILL) document.body.classList.add('still');
if (q.has('bare')) document.body.classList.add('bare');
if (q.get('labels') === 'none') document.body.classList.add('nolabels');
if (q.get('clock')) document.getElementById('clock').textContent = q.get('clock');
if (q.get('count')) document.getElementById('count').textContent = q.get('count');

const canvas = document.getElementById('scene');
const ISOLATE = q.get('isolate');
const WINTER = q.get('season') === 'winter';
if (WINTER) document.body.classList.add('winter');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: STILL, alpha: q.has('transparent') });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const scene = new THREE.Scene();
scene.background = q.has('transparent') ? null : new THREE.Color(WINTER ? 0xeceeec : C.paper);

const W = 4 * PLOT + 3 * GAP, D = 3 * PLOT + 2 * GAP;
const plotCenter = (p) => new THREE.Vector3(
  -W / 2 + PLOT / 2 + p.col * (PLOT + GAP), 0, -D / 2 + PLOT / 2 + p.row * (PLOT + GAP));

// Lights
scene.add(new THREE.HemisphereLight(WINTER ? 0xeef3f8 : 0xfdf8ee, WINTER ? 0xa9b1ba : 0xb8b0a0, WINTER ? 1.25 : 1.1));
const sun = new THREE.DirectionalLight(WINTER ? 0xffe9d2 : 0xfff1dc, WINTER ? 1.9 : 2.2);
sun.position.set(-60, 90, 45);
sun.castShadow = true;
sun.shadow.mapSize.set(4096, 4096);
Object.assign(sun.shadow.camera, { left: -80, right: 80, top: 80, bottom: -80, near: 1, far: 300 });
sun.shadow.bias = -0.0004;
sun.shadow.normalBias = 0.03;
scene.add(sun);

// Board
const boardMat = new THREE.MeshStandardMaterial({ color: C.path, roughness: 1 });
const board = new THREE.Mesh(new THREE.BoxGeometry(W + 10, 4, D + 10), boardMat);
board.position.y = -5; board.receiveShadow = true; scene.add(board);
if (ISOLATE) { board.visible = false; }
const edge = new THREE.Mesh(new THREE.BoxGeometry(W + 10.6, 1.2, D + 10.6),
  new THREE.MeshStandardMaterial({ color: C.wood, roughness: 0.8 }));
edge.position.y = -7.6; scene.add(edge);
if (ISOLATE) edge.visible = false;

// Camera
const aspect = innerWidth / innerHeight;
const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -500, 1000);
const home = { target: new THREE.Vector3(0, 0, 4), zoom: 1, dir: new THREE.Vector3(1, 0.95, 1.25).normalize() };
const angle = q.get('angle');
if (angle !== null) {
  const a = THREE.MathUtils.degToRad(+angle);
  home.dir.set(Math.sin(a), 0.95, Math.cos(a)).normalize();
}
camera.position.copy(home.target).addScaledVector(home.dir, 200);
const controls = new OrbitControls(camera, canvas);
controls.target.copy(home.target);
controls.enableDamping = true;
controls.minZoom = 0.6; controls.maxZoom = 6;
controls.maxPolarAngle = THREE.MathUtils.degToRad(72);
controls.autoRotate = !STILL; controls.autoRotateSpeed = 0.35;
controls.enablePan = false;

function fit() {
  const a = innerWidth / innerHeight;
  const half = Math.max(78 / Math.min(a, 1.6) * 0.62, 50) * (a < 1 ? 1.6 : 1);
  camera.left = -half * a; camera.right = half * a; camera.top = half; camera.bottom = -half;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight, false);
}
addEventListener('resize', fit); fit();

// Plots
const labelsEl = document.getElementById('labels');
const plots = PLOTS.map((p, i) => {
  const root = new THREE.Group();
  root.position.copy(plotCenter(p));
  scene.add(root);
  const el = document.createElement('div');
  el.className = 'label pending';
  el.innerHTML = `${p.name}<small>waiting for agent ${i + 1}</small>`;
  labelsEl.appendChild(el);
  return { ...p, i, root, el, built: false, ticks: [] };
});

function placeholder(plot) {
  const g = new THREE.Group();
  const slab = new THREE.Mesh(new THREE.BoxGeometry(PLOT, 0.6, PLOT),
    new THREE.MeshStandardMaterial({ color: C.unbuilt, roughness: 1 }));
  slab.position.y = -2.7; slab.receiveShadow = true; g.add(slab);
  const pts = [];
  const h = PLOT / 2 - 1;
  for (const [a, b] of [[[-h, -h], [h, -h]], [[h, -h], [h, h]], [[h, h], [-h, h]], [[-h, h], [-h, -h]]]) {
    for (let s = 0; s < 1; s += 0.1) {
      const x0 = a[0] + (b[0] - a[0]) * s, z0 = a[1] + (b[1] - a[1]) * s;
      const x1 = a[0] + (b[0] - a[0]) * (s + 0.05), z1 = a[1] + (b[1] - a[1]) * (s + 0.05);
      pts.push(new THREE.Vector3(x0, -2.35, z0), new THREE.Vector3(x1, -2.35, z1));
    }
  }
  g.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts),
    new THREE.LineBasicMaterial({ color: C.stake })));
  for (const [x, z] of [[-h, -h], [h, -h], [h, h], [-h, h]]) {
    const st = new THREE.Mesh(new THREE.BoxGeometry(0.35, 2.2, 0.35),
      new THREE.MeshStandardMaterial({ color: C.stake }));
    st.position.set(x, -1.3, z); st.castShadow = true; g.add(st);
    const flag = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.5, 0.05),
      new THREE.MeshStandardMaterial({ color: C.cornellRed }));
    flag.position.set(x + 0.5, -0.4, z); g.add(flag);
  }
  plot.root.add(g);
}

async function load(plot) {
  let mod = null, err = null;
  try {
    mod = (await import(`./landmarks/${q.has('demo') && plot.i % 2 ? '_example' : plot.slug}.js?v=${q.get('v') || Date.now()}`)).default;
  } catch (e) { err = e; }
  if (mod && typeof mod.build === 'function') {
    const g = new THREE.Group();
    try {
      const kit = makeKit(THREE, g, (fn) => plot.ticks.push(fn), PLOT);
      await mod.build(kit);
      if (!kit._groundHidden) kit._addGround();
      g.traverse((o) => { if (o.isMesh) { o.castShadow = !o.userData.noShadow; o.receiveShadow = true; } });
      plot.root.add(g);
      plot.built = true;
      plot.el.classList.remove('pending');
      plot.el.innerHTML = `${plot.name}<small>${mod.credit || `built by agent ${plot.i + 1}`}</small>`;
      if (!STILL) { g.scale.y = 0.001; plot.rise = 0; }
      return;
    } catch (e) { err = e; plot.ticks.length = 0; }
  }
  if (err) {
    console.error(`[${plot.slug}]`, err);
    plot.el.innerHTML = `${plot.name}<small>under construction</small>`;
  }
  placeholder(plot);
}

await Promise.all(plots.filter((p) => !ISOLATE || p.slug === ISOLATE).map(load));
if (WINTER) letItSnow();
const done = plots.filter((p) => p.built).length;
if (!q.get('count') && done < plots.length) document.getElementById('count').textContent = `${done} of ${plots.length} plots built`;

// Winter: snow settles on every upward-facing surface, water freezes, snow falls.
function letItSnow() {
  const seen = new Set();
  scene.traverse((o) => {
    if (!o.isMesh || !o.material) return;
    for (const m of [].concat(o.material)) snowOn(m);
  });
  function snowOn(m) {
    if (seen.has(m)) return; seen.add(m);
    if (m.transparent) { m.color.set(0xd6e4ea); m.opacity = 0.97; m.roughness = 0.35; return; }
    if (m === boardMat) return;
    m.onBeforeCompile = (sh) => {
      sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        float snowUp = dot(normal, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz));
        float snow = smoothstep(0.45, 0.75, snowUp);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.97, 0.975, 0.985), snow * 0.94);`);
    };
    m.customProgramCacheKey = () => 'snow';
    m.needsUpdate = true;
  }
  boardMat.color.set(0xe6e8e6);
  const N = 3500, pos = new Float32Array(N * 3), seed = new Float32Array(N);
  let r = 7;
  const rnd = () => ((r = (r * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < N; i++) { pos[i * 3] = (rnd() - 0.5) * (W + 10); pos[i * 3 + 2] = (rnd() - 0.5) * (D + 10); seed[i] = rnd(); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const flakes = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0.85, depthWrite: false }));
  if (!ISOLATE) scene.add(flakes);
  plots[0].ticks.push((t) => {
    for (let i = 0; i < N; i++) {
      const sp = 2 + seed[i] * 3;
      pos[i * 3 + 1] = 40 - ((seed[i] * 50 + t * sp) % 46);
      pos[i * 3] += Math.sin(t * 0.7 + seed[i] * 20) * 0.01;
    }
    geo.attributes.position.needsUpdate = true;
  });
}

// Focus
let focus = null;
function setFocus(plot) {
  focus = plot;
  controls.autoRotate = !STILL && !plot;
}
const ONLY_ = ONLY || ISOLATE;
if (ONLY_) {
  const p = plots.find((p) => p.slug === ONLY_);
  if (p) { setFocus(p); controls.target.copy(p.root.position); camera.position.copy(p.root.position).addScaledVector(home.dir, 200); camera.zoom = +(q.get('zoom') || 3.4); camera.updateProjectionMatrix(); }
}
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
const ALL_LABELS = q.get('labels') === 'all';
let hover = null;
function plotAt(e) {
  ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const hit = ray.intersectObjects(plots.map((p) => p.root), true)[0];
  if (hit) for (let o = hit.object; o; o = o.parent) { const p = plots.find((x) => x.root === o); if (p) return p; }
  return null;
}
canvas.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') hover = plotAt(e); canvas.style.cursor = hover ? 'pointer' : ''; });
let downAt = null;
canvas.addEventListener('pointerdown', (e) => { downAt = [e.clientX, e.clientY]; });
canvas.addEventListener('pointerup', (e) => {
  if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 5) return;
  const p = plotAt(e);
  setFocus(p && p !== focus ? p : null);
});
addEventListener('keydown', (e) => { if (e.key === 'Escape') setFocus(null); });

// Loop
const v = new THREE.Vector3();
const clock = new THREE.Clock();
function frame() {
  const dt = Math.min(clock.getDelta(), 0.05), t = STILL ? +(q.get('t') || 2) : clock.elapsedTime;
  if (!ONLY_) {
    const tgt = focus ? focus.root.position : home.target, z = focus ? 3.2 : +(q.get('zoom') || home.zoom);
    controls.target.lerp(tgt, STILL ? 1 : 0.06);
    camera.zoom += (z - camera.zoom) * (STILL ? 1 : 0.06);
    camera.updateProjectionMatrix();
  }
  controls.update();
  for (const p of plots) {
    if (p.rise !== undefined && p.rise < 1) {
      p.rise = Math.min(1, p.rise + dt / 1.4);
      const e = 1 - Math.pow(1 - p.rise, 3);
      p.root.children.at(-1).scale.y = Math.max(e, 0.001);
    }
    for (const fn of p.ticks) { try { fn(t, dt); } catch (e) { console.error(`[${p.slug}]`, e); p.ticks.length = 0; } }
    v.set(0, 0, PLOT / 2 + 1.5).applyQuaternion(new THREE.Quaternion()).add(p.root.position);
    const near = camera.position.clone().sub(p.root.position).setY(0).normalize().multiplyScalar(PLOT / 2 + 1.2);
    v.copy(p.root.position).add(near).setY(-3);
    v.project(camera);
    p.el.style.left = `${(v.x + 1) / 2 * innerWidth}px`;
    p.el.style.top = `${(1 - v.y) / 2 * innerHeight + 6}px`;
    p.el.style.opacity = ALL_LABELS || p === focus || (p === hover && !focus) ? 1 : 0;
  }
  renderer.render(scene, camera);
  if (STILL) { window.__ready = true; return; }
  requestAnimationFrame(frame);
}
frame();

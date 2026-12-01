// A million particles assemble each landmark the 12 agents built.
import * as THREE from 'three';
import { GPUComputationRenderer } from './vendor/GPUComputationRenderer.js';
import { makeKit } from './kit.js';
import { PLOTS, PLOT, GAP } from './landmarks/plots.js';

const q = new URLSearchParams(location.search);
const CAPTURE = q.has('capture');
if (CAPTURE) document.body.classList.add('capture');
const mobile = matchMedia('(max-width: 700px)').matches;
const SIDE = +(q.get('n') || (mobile ? 512 : 1024));
const N = SIDE * SIDE;

const ORDER = ['mcgraw-tower', 'beebe-lake', 'johnson-museum', 'sage-chapel', 'schoellkopf', 'fall-creek',
  'barton-hall', 'dairy-bar', 'willard-straight', 'arts-quad', 'milstein-hall', 'statler-hotel'];
const SEQ = (q.get('seq') ? q.get('seq').split(',') : ORDER).concat(['board']);

let seed = 1;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

// ---------- renderer / camera ----------
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: CAPTURE });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setClearColor(0x050506, 1);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(32, 1, 1, 2000);
function resize() {
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  camera.setViewOffset(innerWidth, innerHeight, 0, innerHeight * 0.07, innerWidth, innerHeight);
  camera.updateProjectionMatrix();
  pointsMat.uniforms.uSize.value = 0.075 * Math.sqrt(1048576 / N) * renderer.domElement.height / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
}

// ---------- build every landmark once, offscreen ----------
const layout = new Map(PLOTS.map((p) => [p.slug, p]));
const W = 4 * PLOT + 3 * GAP, D = 3 * PLOT + 2 * GAP;
const models = new Map();
async function buildModel(slug) {
  const mod = (await import(`./landmarks/${slug}.js`)).default;
  const g = new THREE.Group();
  const kit = makeKit(THREE, g, () => {}, PLOT);
  await mod.build(kit);
  if (!kit._groundHidden) kit._addGround();
  return { group: g, credit: mod.credit || '' };
}

// Collect world-space triangles with a baked colour, then sample N points by area.
const L = new THREE.Vector3(0.45, 1, 0.3).normalize();
function triangles(groups) {
  const v = [], col = [], area = [];
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  const e1 = new THREE.Vector3(), e2 = new THREE.Vector3(), n = new THREE.Vector3();
  const m = new THREE.Matrix4(), im = new THREE.Matrix4(), tmp = new THREE.Color();
  for (const g of groups) {
    g.updateMatrixWorld(true);
    g.traverse((o) => {
      if (!o.isMesh || !o.geometry?.attributes.position) return;
      const geo = o.geometry, pos = geo.attributes.position, idx = geo.index;
      const tc = idx ? idx.count : pos.count;
      const mats = [].concat(o.material);
      const matOf = (t) => {
        if (!Array.isArray(o.material)) return o.material;
        for (const gr of geo.groups) if (t >= gr.start && t < gr.start + gr.count) return mats[gr.materialIndex] || mats[0];
        return mats[0];
      };
      const inst = o.isInstancedMesh ? o.count : 1;
      for (let k = 0; k < inst; k++) {
        m.copy(o.matrixWorld);
        if (o.isInstancedMesh) { o.getMatrixAt(k, im); m.multiply(im); }
        for (let t = 0; t < tc; t += 3) {
          const i0 = idx ? idx.getX(t) : t, i1 = idx ? idx.getX(t + 1) : t + 1, i2 = idx ? idx.getX(t + 2) : t + 2;
          a.fromBufferAttribute(pos, i0).applyMatrix4(m);
          b.fromBufferAttribute(pos, i1).applyMatrix4(m);
          c.fromBufferAttribute(pos, i2).applyMatrix4(m);
          e1.subVectors(b, a); e2.subVectors(c, a); n.crossVectors(e1, e2);
          let ar = n.length() / 2;
          if (ar < 1e-6) continue;
          n.normalize();
          const mt = matOf(t);
          (o.isInstancedMesh && o.instanceColor ? o.getColorAt(k, tmp) : tmp.copy(mt.color));
          const rgb = tmp.getRGB({ r: 0, g: 0, b: 0 }, THREE.SRGBColorSpace);
          const shade = 0.42 + 0.5 * Math.max(0, n.dot(L)) + 0.12 * Math.max(0, n.y);
          if (ar > 40) ar *= 0.45; // big slabs (ground, plazas) get fewer points than detail
          v.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
          col.push(rgb.r * shade, rgb.g * shade, rgb.b * shade);
          area.push(ar);
        }
      }
    });
  }
  return { v, col, area };
}
function sample(groups) {
  const { v, col, area } = triangles(groups);
  const T = area.length, cum = new Float64Array(T);
  let s = 0;
  for (let i = 0; i < T; i++) cum[i] = s += area[i];
  let ymin = Infinity, ymax = -Infinity;
  for (let i = 1; i < v.length; i += 3) { ymin = Math.min(ymin, v[i]); ymax = Math.max(ymax, v[i]); }
  const P = new Float32Array(N * 4), Cl = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) {
    const r = rnd() * s;
    let lo = 0, hi = T - 1;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (cum[mid] < r) lo = mid + 1; else hi = mid; }
    let u = rnd(), w = rnd();
    if (u + w > 1) { u = 1 - u; w = 1 - w; }
    const o = lo * 9;
    for (let k = 0; k < 3; k++) P[i * 4 + k] = v[o + k] + u * (v[o + 3 + k] - v[o + k]) + w * (v[o + 6 + k] - v[o + k]);
    P[i * 4 + 3] = (P[i * 4 + 1] - ymin) / (ymax - ymin || 1);
    const j = (rnd() - 0.5) * 0.08;
    Cl[i * 4] = col[lo * 3] + j; Cl[i * 4 + 1] = col[lo * 3 + 1] + j; Cl[i * 4 + 2] = col[lo * 3 + 2] + j; Cl[i * 4 + 3] = 1;
  }
  return { P, Cl, height: ymax - ymin };
}
const targets = new Map();
function target(key) {
  if (targets.has(key)) return targets.get(key);
  let groups;
  if (key === 'board') {
    groups = PLOTS.map((p) => {
      const g = new THREE.Group();
      g.add(models.get(p.slug).group.clone());
      g.position.set(-W / 2 + PLOT / 2 + p.col * (PLOT + GAP), 0, -D / 2 + PLOT / 2 + p.row * (PLOT + GAP));
      return g;
    });
  } else groups = [models.get(key).group];
  const { P, Cl, height } = sample(groups);
  const mk = (a) => { const t = new THREE.DataTexture(a, SIDE, SIDE, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true; return t; };
  const t = { pos: mk(P), col: mk(Cl), height };
  targets.set(key, t);
  return t;
}

// ---------- GPU simulation ----------
const gpu = new GPUComputationRenderer(SIDE, SIDE, renderer);
if (!renderer.capabilities.isWebGL2 || !renderer.extensions.has('EXT_color_buffer_float')) gpu.setDataType(THREE.HalfFloatType);
const p0 = gpu.createTexture(), v0 = gpu.createTexture();
for (let i = 0; i < N; i++) {
  const r = 30 * Math.cbrt(rnd()), th = rnd() * 6.283, ph = Math.acos(2 * rnd() - 1);
  p0.image.data.set([r * Math.sin(ph) * Math.cos(th), 8 + r * Math.cos(ph) * 0.6, r * Math.sin(ph) * Math.sin(th), rnd()], i * 4);
}
const FLOW = /* glsl */`
  vec3 flow(vec3 p, float t) {
    vec3 a = vec3(sin(p.y*.21+t*.7)+sin(p.z*.13-t*.5), sin(p.z*.19+t*.6)+sin(p.x*.15+t*.4), sin(p.x*.17-t*.55)+sin(p.y*.23+t*.8));
    vec3 b = vec3(sin(p.y*.57+p.z*.31-t), sin(p.z*.49+p.x*.37+t*.9), sin(p.x*.61+p.y*.29-t*.8));
    return a + b * .55;
  }`;
const velVar = gpu.addVariable('textureVelocity', /* glsl */`
  uniform float uTime, uDt, uPhase, uKick, uMouse;
  uniform vec3 uRayO, uRayD, uCenter;
  uniform sampler2D tTarget;
  ${FLOW}
  void main() {
    vec2 uv = gl_FragCoord.xy / resolution.xy;
    vec4 P = texture2D(texturePosition, uv), T = texture2D(tTarget, uv);
    vec3 v = texture2D(textureVelocity, uv).xyz, p = P.xyz;
    float r = P.w;
    float start = T.w * .58 + r * .22;
    float a = smoothstep(start, start + .2, uPhase);
    vec3 f = flow(p * .9, uTime) * 11. - (p - uCenter) * .32;
    vec3 s = (T.xyz - p) * 46. - v * 2. * sqrt(46.);
    v += mix(f, s, a) * uDt;
    v *= mix(1. - .85 * uDt, 1., a);
    if (uKick > 0.) {
      vec3 d = normalize(p - uCenter + vec3(r - .5, 1.2, fract(r * 7.31) - .5));
      v += d * uKick * (.35 + r);
    }
    vec3 w = p - uRayO, d = w - uRayD * dot(w, uRayD);
    float dd = dot(d, d) + .02;
    v += d * inversesqrt(dd) * uMouse * 520. * exp(-dd * .09) * uDt;
    gl_FragColor = vec4(v, 1.);
  }`, v0);
const posVar = gpu.addVariable('texturePosition', /* glsl */`
  uniform float uDt;
  void main() {
    vec2 uv = gl_FragCoord.xy / resolution.xy;
    vec4 P = texture2D(texturePosition, uv);
    P.xyz += texture2D(textureVelocity, uv).xyz * uDt;
    gl_FragColor = P;
  }`, p0);
gpu.setVariableDependencies(velVar, [velVar, posVar]);
gpu.setVariableDependencies(posVar, [velVar, posVar]);
const VU = velVar.material.uniforms;
Object.assign(VU, {
  uTime: { value: 0 }, uDt: { value: 1 / 60 }, uPhase: { value: 0 }, uKick: { value: 0 }, uMouse: { value: 0 },
  uRayO: { value: new THREE.Vector3() }, uRayD: { value: new THREE.Vector3(0, 0, 1) }, uCenter: { value: new THREE.Vector3(0, 8, 0) },
  tTarget: { value: null },
});
posVar.material.uniforms.uDt = { value: 1 / 60 };
const err = gpu.init();
if (err) throw new Error(err);

// ---------- points ----------
const geo = new THREE.BufferGeometry();
const ref = new Float32Array(N * 2);
for (let i = 0; i < N; i++) { ref[i * 2] = ((i % SIDE) + 0.5) / SIDE; ref[i * 2 + 1] = (Math.floor(i / SIDE) + 0.5) / SIDE; }
geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
geo.setAttribute('ref', new THREE.BufferAttribute(ref, 2));
const pointsMat = new THREE.ShaderMaterial({
  uniforms: { tPos: { value: null }, tVel: { value: null }, tCol: { value: null }, uSize: { value: 1 }, uTime: { value: 0 } },
  vertexShader: /* glsl */`
    uniform sampler2D tPos, tVel, tCol; uniform float uSize, uTime;
    attribute vec2 ref;
    varying vec3 vCol; varying float vA;
    void main() {
      vec4 P = texture2D(tPos, ref);
      vec3 V = texture2D(tVel, ref).xyz, C = texture2D(tCol, ref).rgb;
      float settle = exp(-length(V) * .16);
      float h = fract(P.w * 3.71);
      vec3 hot = mix(vec3(.85, .16, .1), vec3(1., .72, .38), h);
      hot = mix(hot, vec3(.62, .78, 1.), step(.9, fract(P.w * 13.1)));
      float tw = .88 + .24 * sin(uTime * 2.3 + P.w * 61.);
      vCol = mix(hot * .34, C * mix(1., tw, settle), settle);
      vA = settle * settle * .8;
      vec4 mv = modelViewMatrix * vec4(P.xyz, 1.);
      gl_Position = projectionMatrix * mv;
      gl_PointSize = max(1., uSize * (1. + (1. - settle) * .5) / -mv.z);
    }`,
  fragmentShader: /* glsl */`
    varying vec3 vCol; varying float vA;
    void main() {
      vec2 c = gl_PointCoord - .5;
      if (dot(c, c) > .25) discard;
      gl_FragColor = vec4(vCol, vA);
    }`,
  transparent: true, depthTest: true, depthWrite: true,
  blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
});
const points = new THREE.Points(geo, pointsMat);
points.frustumCulled = false;
scene.add(points);

// ---------- timeline ----------
const INTRO = 2.6, BUILD = 3.4, HOLD = 2.3, BOARD_HOLD = 4.5;
const S = { t: 0, idx: -1, lt: 0, cur: null, kick: 0, az: 0.75, R: 120, Rt: 120, ty: 8 };
const $ = (id) => document.getElementById(id);
const nameEl = $('name'), kickerEl = $('kicker'), creditEl = $('credit'), introEl = $('intro'), countEl = $('count'), cursorEl = $('cursor');
function setText(key) {
  const p = layout.get(key);
  const name = key === 'board' ? 'All twelve, at once' : p.name;
  nameEl.innerHTML = [...name].map((ch) => `<span>${ch === ' ' ? '&nbsp;' : ch}</span>`).join('');
  kickerEl.textContent = key === 'board' ? 'NO. 13 / THE CAMPUS' : `NO. ${String(ORDER.indexOf(key) + 1).padStart(2, '0')} / 12`;
  creditEl.textContent = key === 'board' ? 'twelve agents, nine minutes' : models.get(key).credit;
}
function advance() {
  S.idx = (S.idx + 1) % SEQ.length;
  const key = SEQ[S.idx];
  S.cur = key;
  const t = target(key);
  VU.tTarget.value = t.pos;
  pointsMat.uniforms.tCol.value = t.col;
  S.kick = S.idx === 0 && S.t < INTRO + 0.1 ? 0 : 22;
  S.lt = 0;
  S.Rt = key === 'board' ? 175 : 62 + t.height * 1.0;
  S.ty = key === 'board' ? 2 : t.height * 0.38;
  VU.uCenter.value.set(0, S.ty + 4, 0);
  setText(key);
}
const holdOf = () => (S.cur === 'board' ? BOARD_HOLD : HOLD);

// ---------- pointer ----------
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
let mouseT = 0, mouseAmt = 0, mx = -1, my = -1;
function aim(x, y) {
  mx = x; my = y;
  ndc.set((x / innerWidth) * 2 - 1, -(y / innerHeight) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  VU.uRayO.value.copy(ray.ray.origin);
  VU.uRayD.value.copy(ray.ray.direction);
}
if (!CAPTURE) {
  addEventListener('pointermove', (e) => { aim(e.clientX, e.clientY); mouseT = 1; });
  addEventListener('pointerdown', () => { if (S.idx >= 0) advance(); });
  addEventListener('keydown', (e) => { if (e.key === 'ArrowRight' || e.key === ' ') advance(); });
}
// Scripted "ghost hand" for the recorded video: sweeps through two of the builds.
function ghost() {
  const k = S.cur, hold = S.lt - BUILD;
  if (!((k === 'sage-chapel' || k === 'board') && hold > 0.2 && hold < 2.1)) { cursorEl.style.opacity = 0; return 0; }
  const u = (hold - 0.2) / 1.9;
  const x = innerWidth * (0.28 + 0.44 * u), y = innerHeight * (0.52 + 0.1 * Math.sin(u * 6.283));
  aim(x, y);
  cursorEl.style.left = x + 'px'; cursorEl.style.top = y + 'px';
  cursorEl.style.opacity = Math.min(1, Math.sin(u * Math.PI) * 3);
  return Math.sin(u * Math.PI);
}

// ---------- step ----------
const DT = 1 / 60;
function step() {
  S.t += DT; S.lt += DT;
  if (S.idx < 0 && S.t > INTRO) advance();
  else if (S.idx >= 0 && S.lt > BUILD + holdOf()) advance();
  VU.uTime.value = S.t;
  VU.uPhase.value = S.idx < 0 ? 0 : Math.min(1, S.lt / (BUILD - 0.4));
  VU.uKick.value = S.kick; S.kick = 0;
  mouseAmt += ((CAPTURE ? ghost() : mouseT) - mouseAmt) * 0.12;
  mouseT *= 0.96;
  VU.uMouse.value = mouseAmt;
  gpu.compute();
}
function frame() {
  S.R += (S.Rt - S.R) * 0.025;
  S.az += 0.0016;
  const el = 0.5;
  camera.position.set(Math.sin(S.az) * Math.cos(el) * S.R, S.ty + Math.sin(el) * S.R, Math.cos(S.az) * Math.cos(el) * S.R);
  camera.lookAt(0, S.ty, 0);
  camera.updateMatrixWorld();
  if (mx >= 0 && !CAPTURE) aim(mx, my);
  pointsMat.uniforms.tPos.value = gpu.getCurrentRenderTarget(posVar).texture;
  pointsMat.uniforms.tVel.value = gpu.getCurrentRenderTarget(velVar).texture;
  pointsMat.uniforms.uTime.value = S.t;
  renderer.render(scene, camera);
  hud();
}
function hud() {
  const io = S.t < 0.4 ? S.t / 0.4 : S.t < INTRO - 0.6 ? 1 : Math.max(0, (INTRO - S.t) / 0.6);
  introEl.style.opacity = io;
  const shown = Math.min(N, Math.floor(N * Math.min(1, S.t / 2.2) ** 2));
  countEl.textContent = shown.toLocaleString('en-US');
  const end = BUILD + holdOf();
  [...nameEl.children].forEach((sp, i) => {
    const a = THREE.MathUtils.clamp((S.lt - BUILD * 0.55 - i * 0.025) / 0.45, 0, 1) * THREE.MathUtils.clamp((end - S.lt) / 0.35, 0, 1);
    const e = 1 - (1 - a) ** 3;
    sp.style.opacity = e;
    sp.style.transform = `translateY(${(1 - e) * 0.45}em)`;
    sp.style.filter = `blur(${(1 - e) * 8}px)`;
  });
  const m = S.idx < 0 ? 0 : THREE.MathUtils.clamp((S.lt - BUILD * 0.5) / 0.4, 0, 1) * THREE.MathUtils.clamp((end - S.lt) / 0.35, 0, 1);
  kickerEl.style.opacity = creditEl.style.opacity = m;
}

// ---------- boot ----------
for (const p of PLOTS) models.set(p.slug, await buildModel(p.slug));
resize();
addEventListener('resize', resize);
target(SEQ[0]);
VU.tTarget.value = targets.get(SEQ[0]).pos;
pointsMat.uniforms.tCol.value = targets.get(SEQ[0]).col;
window.__step = (frames = 1, sub = 2) => { for (let f = 0; f < frames; f++) { for (let s = 0; s < sub; s++) step(); frame(); } };
if (CAPTURE) {
  frame();
} else {
  let last = performance.now(), acc = 0;
  const loop = (now) => {
    acc = Math.min(acc + (now - last) / 1000, 4 * DT); last = now;
    while (acc >= DT) { step(); acc -= DT; }
    frame();
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
  // pre-sample upcoming landmarks during idle time
  let pi = 1;
  const pre = () => { if (pi < SEQ.length) { target(SEQ[pi++]); setTimeout(pre, 400); } };
  setTimeout(pre, 1500);
}
window.__ready = true;

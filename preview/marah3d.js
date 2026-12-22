import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { drawSubtitles } from '/src/engine/subtitle.js';
import { drawRoundedRect as rr } from '/src/engine/shapes.js';
import { clamp, easeInOutCubic, lerp, progress } from '/src/engine/math.js';
import { startRecordProgress, recMime, REC_EXT } from '/src/engine/recordProgress.js';
import { MARAH_SUBTITLES as SUBS } from '/src/scenes/janganMarahSubtitles.js';

const W = 1080, H = 1920, DURATION = 87.4;
const WARP = [[0, 0], [0.06, 0.3], [5.52, 4.5], [5.86, 4.8], [9.68, 9], [10.04, 9.3], [12.68, 13.5], [13.08, 13.8], [17.26, 18], [17.6, 18.3], [20.42, 23], [20.82, 23.3], [27.16, 29], [27.64, 29.3], [31.56, 34], [32, 34.3], [37.18, 38.5], [37.62, 38.8], [41.54, 44], [42.08, 44.3], [46.74, 49], [47.1, 49.3], [51.62, 54], [52.04, 54.3], [55.06, 59], [55.44, 59.3], [57.88, 63], [58.28, 63.3], [62.54, 67.5], [62.88, 67.8], [70.84, 74], [71.22, 74.3], [77.36, 79], [77.74, 79.3], [82.12, 84], [82.54, 84.3], [87.2, 90], [87.4, 90.5]];
function toScene(a) {
  let i = 0; while (i < WARP.length - 2 && a > WARP[i + 1][0]) i++;
  const [a0, s0] = WARP[i], [a1, s1] = WARP[i + 1];
  return s0 + clamp((a - a0) / (a1 - a0 || 1), 0, 1) * (s1 - s0);
}
const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const fade = (t, a, b, c, d) => progress(t, a, b) * (1 - progress(t, c, d));

// ---------------- renderer ----------------
const gl = document.createElement('canvas'); gl.width = W; gl.height = H;
const renderer = new THREE.WebGLRenderer({ canvas: gl, antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H, false);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.shadowMap.enabled = true;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(48, W / H, 0.1, 300);
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.45;
const hemi = new THREE.HemisphereLight(0xfff4e0, 0x55607a, 1.2); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffe2b8, 2.4); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 40 });
scene.add(sun, sun.target);

const mat = (color, roughness = 0.65, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...extra });
const INKM = new THREE.MeshBasicMaterial({ color: 0x2a1f1c, side: THREE.BackSide });
function mesh(geo, m, parent, x = 0, y = 0, z = 0, ol = 0) {
  const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; parent.add(o);
  if (ol) { const b = new THREE.Mesh(geo, INKM); b.scale.setScalar(1 + ol); o.add(b); }
  return o;
}
const box = (w, h, d, m, parent, x, y, z) => mesh(new THREE.BoxGeometry(w, h, d), m, parent, x, y, z);
const cyl = (rt, rb, h, m, parent, x, y, z, seg = 20) => mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m, parent, x, y, z);
const sph = (r, m, parent, x, y, z, ol = 0) => mesh(new THREE.SphereGeometry(r, 20, 16), m, parent, x, y, z, ol);
const cap = (r, l, m, parent, x, y, z, ol = 0) => mesh(new THREE.CapsuleGeometry(r, l, 6, 14), m, parent, x, y, z, ol);
function ctex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const wmLight = new Image(); wmLight.src = '/assets/images/watermark-light.png';

// ---------------- karakter chibi ----------------
const SC = 0.85;
function makeChar(o) {
  const root = new THREE.Group(); root.scale.setScalar(SC); scene.add(root);
  const body = new THREE.Group(); root.add(body);
  const skin = mat(o.skin ?? 0xfbcfb0, 0.55), headSkin = mat(o.skin ?? 0xfbcfb0, 0.55);
  const cloth = mat(o.shirt, 0.75, o.stripes ? { map: o.stripes } : {}), pants = mat(o.pants ?? 0x8a7d6a, 0.8), shoe = mat(o.shoe ?? 0xf1ece0, 0.5);
  const legs = [-1, 1].map((s) => {
    const hip = new THREE.Group(); hip.position.set(s * 0.13, 0.6, 0); body.add(hip);
    sph(0.105, pants, hip, 0, 0, 0); cap(0.1, 0.14, pants, hip, 0, -0.14, 0);
    const knee = new THREE.Group(); knee.position.y = -0.28; hip.add(knee);
    sph(0.095, pants, knee, 0, 0, 0); cap(0.09, 0.12, pants, knee, 0, -0.13, 0);
    const ft = sph(0.12, shoe, knee, 0, -0.27, 0.06); ft.scale.set(1, 0.6, 1.5);
    return { hip, knee };
  });
  if (o.skirt) cyl(0.25, 0.4, 0.56, mat(o.skirt, 0.85), body, 0, 0.34, 0);
  const upper = new THREE.Group(); upper.position.y = 0.6; body.add(upper);
  const tm = cap(0.27, 0.2, cloth, upper, 0, 0.3, 0, 0.045); tm.scale.set(1, 1, 0.82);
  if (o.hoodie) {
    const hd = mesh(new THREE.TorusGeometry(0.27, 0.085, 10, 24), mat(0x272222, 0.9), upper, 0, 0.66, 0, 0); hd.rotation.x = Math.PI / 2; hd.scale.set(1, 0.85, 1);
    const crown = new THREE.Shape(); crown.moveTo(0, 0); crown.lineTo(-0.02, 0.08); crown.lineTo(0.03, 0.04); crown.lineTo(0.06, 0.1); crown.lineTo(0.09, 0.04); crown.lineTo(0.14, 0.08); crown.lineTo(0.12, 0); crown.closePath();
    const cr = new THREE.Mesh(new THREE.ShapeGeometry(crown), new THREE.MeshBasicMaterial({ color: 0xffffff })); cr.position.set(0.1, 0.22, 0.225); upper.add(cr);
  }
  if (o.strap) {
    const st = box(0.07, 0.78, 0.02, mat(0x5b643e, 0.8), upper, 0, 0.32, 0.225); st.rotation.z = 0.62;
    box(0.26, 0.2, 0.16, mat(0x5b643e, 0.8), upper, 0.27, 0.0, 0.14);
  }
  if (o.buttons) [0.34, 0.2, 0.06].forEach((y) => sph(0.026, mat(0x4a3b33), upper, 0, y, 0.225));
  const belly = o.belly ? (() => { const b = sph(0.3, mat(o.shirt, 0.75), upper, 0, 0.16, 0.2, 0.05); b.scale.set(1, 0.95, 0.8); return b; })() : null;
  const arms = [-1, 1].map((s) => {
    const sh = new THREE.Group(); sh.position.set(s * 0.34, 0.52, 0); upper.add(sh);
    sph(0.09, cloth, sh, 0, 0, 0); cap(0.077, 0.13, cloth, sh, 0, -0.14, 0);
    const el = new THREE.Group(); el.position.y = -0.27; sh.add(el);
    sph(0.077, cloth, el, 0, 0, 0); cap(0.07, 0.11, cloth, el, 0, -0.12, 0);
    const hand = sph(0.09, skin, el, 0, -0.26, 0);
    return { sh, el, hand };
  });
  const head = new THREE.Group(); head.position.y = 0.96; upper.add(head);
  const hs = sph(0.42, headSkin, head, 0, 0, 0, 0.04); hs.scale.set(1, 0.95, 0.97);
  if (!o.hijab) [-1, 1].forEach((s) => sph(0.09, skin, head, s * 0.41, -0.02, 0));
  const cheekM = new THREE.MeshBasicMaterial({ color: 0xf48787, transparent: true, opacity: 0.5 });
  [-1, 1].forEach((s) => { const c = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), cheekM); c.position.set(s * 0.25, -0.09, 0.33); c.scale.set(1.3, 0.7, 0.35); c.lookAt(s * 0.5, -0.09, 1); head.add(c); });
  // wajah
  const dark = new THREE.MeshBasicMaterial({ color: 0x2a1f1c }), white = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const hairM = mat(o.hairColor ?? 0x2b211e, 0.8);
  const eyes = [-1, 1].map((s) => {
    const g = new THREE.Group(); g.position.set(s * 0.16, 0.03, 0.36); head.add(g);
    const blk = new THREE.Mesh(new THREE.SphereGeometry(0.07, 14, 12), dark); g.add(blk);
    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 8), white); hl.position.set(0.02, 0.035, 0.05); g.add(hl);
    const wht = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 12), white); wht.scale.set(1, 1.15, 0.5); wht.position.z = 0.0; g.add(wht);
    const wo = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 12), INKM); wo.scale.set(1.12, 1.27, 0.55); g.add(wo);
    const pup = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), dark); pup.position.z = 0.05; g.add(pup);
    return { g, blk, hl, wht, wo, pup };
  });
  const brows = [-1, 1].map((s) => { const b = mesh(new THREE.CapsuleGeometry(0.016, 0.1, 4, 8), mat(o.browColor ?? o.hairColor ?? 0x2b211e, 0.8), head, s * 0.16, 0.17, 0.35); b.castShadow = false; return b; });
  const mArc = (flip) => { const m = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.015, 6, 16, Math.PI), dark); m.position.set(0, flip ? -0.2 : -0.16, 0.375); if (!flip) m.rotation.z = Math.PI; head.add(m); return m; };
  const mSmile = mArc(false), mFrown = mArc(true);
  const mFlat = new THREE.Mesh(new THREE.CapsuleGeometry(0.014, 0.1, 4, 8), dark); mFlat.rotation.z = Math.PI / 2; mFlat.position.set(0, -0.17, 0.375); head.add(mFlat);
  const mOpen = new THREE.Mesh(new THREE.SphereGeometry(0.07, 14, 12), new THREE.MeshBasicMaterial({ color: 0x7a2323 })); mOpen.position.set(0, -0.17, 0.365); head.add(mOpen);
  const mOpenO = new THREE.Mesh(new THREE.SphereGeometry(0.07, 14, 12), INKM); mOpenO.position.copy(mOpen.position); head.add(mOpenO);
  const tears = [-1, 1].map((s) => { const t = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), new THREE.MeshBasicMaterial({ color: 0x60a5fa })); t.scale.y = 1.5; head.add(t); return { t, s }; });
  const sweat = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), new THREE.MeshBasicMaterial({ color: 0x7dd3fc })); sweat.scale.y = 1.5; head.add(sweat);
  const hairG = new THREE.Group(); head.add(hairG);
  // rambut / aksesori
  if (o.hair === 'curly') {
    for (let i = 0; i < 26; i++) {
      const th = 0.15 + rnd() * 1.15, ph = rnd() * Math.PI * 2;
      const x = Math.sin(th) * Math.cos(ph), y = Math.cos(th), z = Math.sin(th) * Math.sin(ph);
      if (z > 0.2 && th > 0.85) continue;
      const r = 0.12 + rnd() * 0.05; sph(r, hairM, hairG, x * 0.4, y * 0.4 + 0.03, z * 0.4, 0.12);
    }
    sph(0.2, hairM, hairG, 0, 0.36, 0, 0.1);
  } else if (o.hair === 'cap') {
    const sh = mesh(new THREE.SphereGeometry(0.435, 24, 14, 0, Math.PI * 2, 0, 1.42), hairM, hairG, 0, 0.0, 0);
    const capM = mat(0xd2bf92, 0.7);
    const c = mesh(new THREE.SphereGeometry(0.455, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.42), capM, hairG, 0, 0.03, -0.04, 0.03); c.rotation.x = -0.62;
    const brim = box(0.36, 0.03, 0.26, capM, hairG, 0, 0.2, -0.5); brim.rotation.x = 0.35;
    sph(0.03, mat(0x3b2a24), hairG, 0, 0.43, -0.12);
  } else if (o.hair === 'hijab') {
    const hj = mat(o.hijab, 0.85, { side: THREE.DoubleSide });
    const op = mesh(new THREE.SphereGeometry(0.5, 28, 20, Math.PI / 2 + 0.78, Math.PI * 2 - 1.56, 0.5, 2.0), hj, hairG, 0, -0.02, -0.05, 0.03);
    mesh(new THREE.SphereGeometry(0.5, 28, 12, 0, Math.PI * 2, 0, 0.62), hj, hairG, 0, -0.02, -0.04, 0.03);
    const dr = sph(0.5, hj, upper, 0, 0.36, -0.02, 0.03); dr.scale.set(1.0, 0.56, 0.8);
    if (o.flower) { const f = new THREE.Group(); f.position.set(0.32, 0.25, 0.3); f.rotation.y = 0.8; head.add(f); for (let i = 0; i < 5; i++) { const a = i * 1.256; sph(0.05, mat(0xfdf6e8, 0.6), f, Math.cos(a) * 0.065, Math.sin(a) * 0.065, 0, 0.1); } sph(0.04, mat(0xf4c983), f, 0, 0, 0.03); }
  } else if (o.hair === 'short') {
    mesh(new THREE.SphereGeometry(0.435, 24, 14, 0, Math.PI * 2, 0, 1.15), hairM, hairG, 0, 0.0, -0.01);
  }
  if (o.glasses) [-1, 1].forEach((s) => { const g = mesh(new THREE.TorusGeometry(0.115, 0.012, 8, 24), mat(o.glasses, 0.4), head, s * 0.16, 0.03, 0.4); g.castShadow = false; });
  if (o.glasses) box(0.07, 0.014, 0.014, mat(o.glasses, 0.4), head, 0, 0.05, 0.4);
  if (o.mustache) { const m = cap(0.02, 0.15, mat(0x2a1f1c), head, 0, -0.1, 0.385); m.rotation.z = Math.PI / 2; }
  const baseSkin = new THREE.Color(o.skin ?? 0xfbcfb0), red = new THREE.Color(0xe85a4f);
  const MOODS = {
    smile: { br: 0.08, eye: 'dot', mouth: 'smile' }, happy: { br: -0.05, eye: 'dot', mouth: 'open', ms: [1.25, 0.7] },
    talk: { br: 0.05, eye: 'dot', mouth: 'talk' }, sad: { br: 0.38, eye: 'dot', mouth: 'frown', tears: true }, flat: { br: 0, eye: 'dot', mouth: 'flat' },
    kesal: { br: -0.45, eye: 'half', mouth: 'flat' }, marah: { br: -0.75, eye: 'half', mouth: 'talk', ms: [1.3, 1.0] }, panik: { br: 0.55, by: 0.05, eye: 'wide', mouth: 'oh' },
  };
  const api = {
    root, body, upper, head, legs, arms, belly, skin, hair: hairG,
    mood: 'smile', tint: 0,
    face(t) {
      const m = MOODS[this.mood] || MOODS.smile;
      headSkin.color.copy(baseSkin).lerp(red, this.tint);
      brows.forEach((b, i) => { const s = i ? 1 : -1; b.rotation.z = Math.PI / 2 - s * m.br; b.position.y = 0.17 + (m.by || 0); });
      const blink = (t * 0.9 + root.position.x * 0.3) % 3.4 < 0.12 ? 0.12 : 1;
      eyes.forEach((e, i) => {
        const s = i ? 1 : -1, wide = m.eye === 'wide';
        e.blk.visible = !wide; e.hl.visible = m.eye === 'dot'; e.wht.visible = e.wo.visible = e.pup.visible = wide;
        e.blk.scale.set(0.75, (m.eye === 'half' ? 0.5 : 1.1) * blink, 0.45);
        e.blk.position.set(m.eye === 'half' ? 0.015 : 0, m.eye === 'half' ? -0.015 : 0, 0);
        if (wide) e.pup.position.set(Math.sin(t * 25) * 0.012, Math.cos(t * 31) * 0.01, 0.05);
      });
      mSmile.visible = m.mouth === 'smile'; mFrown.visible = m.mouth === 'frown'; mFlat.visible = m.mouth === 'flat';
      const open = m.mouth === 'open' || m.mouth === 'talk' || m.mouth === 'oh'; mOpen.visible = mOpenO.visible = open;
      if (open) {
        const ms = m.ms || [1, 1], ty = m.mouth === 'talk' ? 0.35 + Math.abs(Math.sin(t * 9)) * 0.85 : m.mouth === 'oh' ? 1.25 : 0.7;
        mOpen.scale.set(ms[0] * (m.mouth === 'oh' ? 0.85 : 1), ty * ms[1], 0.4); mOpenO.scale.set(mOpen.scale.x * 1.15, mOpen.scale.y * 1.15 + 0.05, 0.45);
      }
      tears.forEach(({ t: tm, s }, i) => { tm.visible = !!m.tears; const u = (t * 0.7 + i * 0.5) % 1; tm.position.set(s * 0.17, 0.0 - u * 0.25, 0.37); tm.material.opacity = 1; });
      sweat.visible = m.eye === 'wide'; { const u = (t * 1.3) % 1; sweat.position.set(0.34, 0.2 - u * 0.2, 0.22); }
    },
    place(x, y, z, ry = 0) { root.position.set(x, y, z); root.rotation.y = ry; },
  };
  return api;
}
const stripeTex = ctex(64, 128, (g, w, h) => { g.fillStyle = '#f4ecda'; g.fillRect(0, 0, w, h); g.fillStyle = '#7b8154'; for (let y = 6; y < h; y += 22) g.fillRect(0, y, w, 9); });
stripeTex.wrapS = stripeTex.wrapT = THREE.RepeatWrapping; stripeTex.repeat.set(1, 1);
function makeBaby() {
  const g = new THREE.Group(); const cloth = mat(0xfde7d0, 0.9), pink = mat(0xf9a8d4, 0.9), skin = mat(0xfbcfb0, 0.55);
  const b = cap(0.13, 0.22, cloth, g, 0, 0, 0, 0.05); b.rotation.z = Math.PI / 2;
  const st = mesh(new THREE.TorusGeometry(0.135, 0.02, 6, 16), pink, g, 0.03, 0, 0); st.rotation.y = Math.PI / 2;
  const hd = sph(0.15, skin, g, 0.27, 0.02, 0.02, 0.05);
  const dark = new THREE.MeshBasicMaterial({ color: 0x2a1f1c });
  [-1, 1].forEach((s2) => { const e = mesh(new THREE.TorusGeometry(0.03, 0.007, 6, 10, Math.PI), dark, g, 0.4, 0.04, 0.02 + s2 * 0.06); e.rotation.set(0, Math.PI / 2, Math.PI); e.castShadow = false; });
  sph(0.025, new THREE.MeshBasicMaterial({ color: 0xf48787 }), g, 0.405, -0.03, 0.0).scale.set(0.5, 0.8, 1.2);
  sph(0.045, mat(0xf9a8d4), g, 0.3, 0.14, 0.02);
  g.visible = false; return g;
}
const omar = makeChar({ shirt: 0x373130, pants: 0x7a6a52, hair: 'curly', hoodie: true, shoe: 0x2a2a2a });
const afkar = makeChar({ shirt: 0xf4ecda, stripes: stripeTex, pants: 0x5b643e, hair: 'cap', glasses: 0x2a1f1c, strap: true, hairColor: 0x3b2a24 });
const nala = makeChar({ shirt: 0xe8c9a5, pants: 0x393233, skirt: 0x2b2627, hair: 'hijab', hijab: 0x393233, glasses: 0xfffaf0, flower: true, buttons: true, belly: true, shoe: 0xf1ece0, browColor: 0x393233 });
const bos = makeChar({ shirt: 0x2b3a55, pants: 0x1f2937, hair: 'short', hairColor: 0x2a1f1c, glasses: 0x2a1f1c, mustache: true, shoe: 0x222222 });
const rekan = makeChar({ shirt: 0x8fa7bf, pants: 0x475569, hair: 'short', hairColor: 0x4a3020, mustache: true, shoe: 0x222222 });
const CHARS = [omar, afkar, nala, bos, rekan];
const baby = makeBaby(); nala.upper.add(baby); baby.position.set(-0.02, 0.2, 0.36); baby.rotation.set(0, -0.35, 0.1); baby.scale.setScalar(1.4);

// pose: aL/aR = [maju(-)/mundur(+), keluar, siku], l = [paha, lutut], lean
function pose(c, p = {}) {
  const d = { aL: [0, 0.08, 0], aR: [0, 0.08, 0], lL: [0, 0], lR: [0, 0], lean: 0, hx: 0, hy: 0 };
  Object.assign(d, p);
  [d.aL, d.aR].forEach((a, i) => { const s = i ? 1 : -1, r = c.arms[i]; r.sh.rotation.set(a[0], 0, s * a[1]); r.el.rotation.x = a[2]; });
  [d.lL, d.lR].forEach((l, i) => { c.legs[i].hip.rotation.x = l[0]; c.legs[i].knee.rotation.x = l[1]; });
  c.upper.rotation.x = d.lean; c.head.rotation.set(d.hx, d.hy, 0);
}
function breathe(c, t) { c.upper.scale.y = 1 + Math.sin(t * 2.2 + c.root.position.x) * 0.012; }
function stand(c, t, p = {}) { pose(c, p); breathe(c, t); }
const SIT = { lL: [-1.5, 1.5], lR: [-1.5, 1.5] };
function walk(t, p = {}, f = 9) { const s = Math.sin(t * f) * 0.55; return { lL: [s, 0], lR: [-s, 0], aL: [-s * 0.7, 0.08, 0], aR: [s * 0.7, 0.08, 0], ...p }; }
const SEATW = 0.6 * SC;

// ---------------- properti ----------------
function makeHelmet() {
  const g = new THREE.Group();
  const bm = mat(0x1d4ed8, 0.35, { side: THREE.DoubleSide });
  mesh(new THREE.SphereGeometry(0.5, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.4), bm, g, 0, 0.03, 0, 0.03).rotation.x = -0.25;
  box(0.46, 0.1, 0.1, mat(0xbae6fd, 0.1, { transparent: true, opacity: 0.9 }), g, 0, 0.31, 0.4).rotation.x = -0.5;
  box(0.1, 0.02, 0.8, mat(0xf8fafc, 0.5), g, 0, 0.5, -0.05);
  return g;
}
const helmet = makeHelmet(); helmet.scale.setScalar(SC); scene.add(helmet);
const BS = 1.1;
function makeBike(color) {
  const g = new THREE.Group(); const m = mat(color, 0.35, { metalness: 0.3 }), blk = mat(0x1f2937, 0.5), steel = mat(0xb8c0cc, 0.3, { metalness: 0.8 });
  const wheels = [-0.65, 0.65].map((x) => {
    const w = new THREE.Group(); w.position.set(x, 0.32, 0); g.add(w);
    mesh(new THREE.TorusGeometry(0.255, 0.07, 12, 28), mat(0x111827, 0.9), w);
    const rim = mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 24), mat(0xe5e7eb, 0.3, { metalness: 0.6 }), w); rim.rotation.x = Math.PI / 2;
    for (let i = 0; i < 5; i++) { const sp = box(0.4, 0.025, 0.03, steel, w, 0, 0, 0.03); sp.rotation.z = i * Math.PI / 5; }
    return w;
  });
  const tank = cap(0.17, 0.4, m, g, 0.12, 0.8, 0, 0.04); tank.rotation.z = Math.PI / 2;
  const tail = cap(0.11, 0.35, m, g, -0.52, 0.8, 0, 0.04); tail.rotation.z = Math.PI / 2 - 0.2;
  box(0.6, 0.12, 0.34, blk, g, -0.22, 0.93, 0).castShadow = true;
  const fork = cyl(0.035, 0.035, 0.75, steel, g, 0.58, 0.68, 0); fork.rotation.z = -0.28;
  box(0.04, 0.04, 0.62, blk, g, 0.5, 1.03, 0);
  [-1, 1].forEach((s) => sph(0.045, blk, g, 0.5, 1.03, s * 0.32));
  sph(0.09, mat(0xfef08a, 0.2, { emissive: 0xfef08a, emissiveIntensity: 0.6 }), g, 0.6, 0.92, 0);
  cyl(0.05, 0.04, 0.5, steel, g, -0.45, 0.4, 0.2).rotation.z = Math.PI / 2;
  box(0.5, 0.04, 0.24, m, g, 0.62, 0.55, 0);
  const metal = mat(0x4b5563, 0.35, { metalness: 0.7 }), metal2 = mat(0x6b7280, 0.3, { metalness: 0.8 });
  box(0.5, 0.34, 0.36, metal, g, 0.02, 0.46, 0);
  box(0.34, 0.24, 0.3, metal2, g, 0.1, 0.7, 0); for (let i = 0; i < 4; i++) box(0.36, 0.015, 0.34, steel, g, 0.1, 0.62 + i * 0.05, 0);
  [-1, 1].forEach((s2) => { sph(0.13, steel, g, -0.12, 0.42, s2 * 0.2).scale.set(1, 1, 0.45); sph(0.07, blk, g, -0.12, 0.42, s2 * 0.235); });
  [-1, 1].forEach((s2) => { box(0.8, 0.05, 0.05, blk, g, -0.35, 0.36, s2 * 0.17); box(0.06, 0.06, 0.2, steel, g, 0.1, 0.3, s2 * 0.25); const sh = cyl(0.025, 0.025, 0.4, steel, g, -0.5, 0.62, s2 * 0.15); sh.rotation.z = 0.5; });
  const ex = cyl(0.055, 0.045, 0.7, steel, g, -0.2, 0.3, 0.22); ex.rotation.z = Math.PI / 2 + 0.1; cyl(0.075, 0.075, 0.34, mat(0x9ca3af, 0.3, { metalness: 0.8 }), g, -0.62, 0.34, 0.22).rotation.z = Math.PI / 2;
  const pipe = cyl(0.03, 0.03, 0.4, steel, g, 0.28, 0.4, 0.2); pipe.rotation.z = 0.6;
  box(0.35, 0.08, 0.3, blk, g, 0.0, 0.25, 0);
  const ch = mesh(new THREE.TorusGeometry(0.1, 0.012, 6, 16), blk, g, -0.58, 0.32, 0.12); ch.castShadow = false;
  g.scale.setScalar(BS); scene.add(g);
  return { g, wheels, spin(p) { wheels.forEach((w) => { w.rotation.z = -p / (0.32 * BS); }); } };
}
const bikeO = makeBike(0x2563eb), bikeS = makeBike(0xdc2626);
const SEAT_Y = 0.99 * BS;

// ---------------- set: kamar ----------------
const OFF = { room: 200, road: 0, clinic: 400, had: 600, office: 800, desk: 1000, end: 1200 };
const sets = {};
function grp(name) { const g = new THREE.Group(); g.position.x = OFF[name]; scene.add(g); sets[name] = g; return g; }
const floorM = (c, parent, w = 40, d = 30, z = 0) => { const f = mesh(new THREE.PlaneGeometry(w, d), mat(c, 0.9), parent, 0, 0, z); f.rotation.x = -Math.PI / 2; f.castShadow = false; return f; };
const woodTex = ctex(256, 256, (g, w, h) => { g.fillStyle = '#c9a77c'; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#bd9a6d' : '#d4b48a'; g.fillRect(0, i * 32, w, 30); g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(0, i * 32 + 30, w, 2); } });
woodTex.wrapS = woodTex.wrapT = THREE.RepeatWrapping; woodTex.repeat.set(5, 5);
{
  const r = grp('room');
  const f = mesh(new THREE.PlaneGeometry(12, 10), mat(0xffffff, 0.8, { map: woodTex }), r, 0, 0, 0); f.rotation.x = -Math.PI / 2;
  box(12, 5, 0.2, mat(0xddd6fe, 0.95), r, 0, 2.5, -3);
  box(0.2, 5, 10, mat(0xcfc7f5, 0.95), r, -4.5, 2.5, 1);
  box(1.7, 2.0, 0.1, mat(0x78350f, 0.7), r, 1.9, 2.2, -2.9);
  box(1.5, 1.8, 0.05, new THREE.MeshBasicMaterial({ color: 0xfcd34d }), r, 1.9, 2.2, -2.83);
  box(0.06, 1.8, 0.06, mat(0x78350f), r, 1.9, 2.2, -2.8); box(1.5, 0.06, 0.06, mat(0x78350f), r, 1.9, 2.2, -2.8);
  // jam dinding 07.45
  const ck = mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.06, 32), mat(0x78350f), r, -0.6, 3.1, -2.88); ck.rotation.x = Math.PI / 2;
  const cf = mesh(new THREE.CircleGeometry(0.36, 32), new THREE.MeshBasicMaterial({ color: 0xfffbeb }), r, -0.6, 3.1, -2.84);
  const hand = (len, ang, w) => { const h = box(w, len, 0.02, new THREE.MeshBasicMaterial({ color: 0x2a1f1c }), r, -0.6 + Math.sin(ang) * len / 2, 3.1 + Math.cos(ang) * len / 2, -2.82); h.rotation.z = -ang; };
  hand(0.2, (7.75 / 12) * Math.PI * 2, 0.05); hand(0.3, (45 / 60) * Math.PI * 2, 0.03);
  // kasur
  box(2.6, 0.4, 1.9, mat(0x78350f, 0.8), r, -1.9, 0.2, -1.9); box(2.5, 0.28, 1.8, mat(0xf8fafc, 0.9), r, -1.9, 0.54, -1.9);
  box(1.7, 0.16, 1.82, mat(0x6366f1, 0.9), r, -1.45, 0.76, -1.9); cap(0.22, 0.6, mat(0xe0e7ff, 0.9), r, -2.8, 0.82, -1.9).rotation.x = Math.PI / 2;
  box(0.1, 1.2, 1.9, mat(0x78350f, 0.8), r, -3.25, 0.6, -1.9);
  // meja kecil + weker
  box(0.7, 0.6, 0.6, mat(0xa16207, 0.8), r, -3.5, 0.3, -0.7);
  sph(0.2, mat(0xef4444, 0.4), r, -3.5, 0.8, -0.7); sph(0.07, mat(0xfacc15), r, -3.65, 1.02, -0.7); sph(0.07, mat(0xfacc15), r, -3.35, 1.02, -0.7);
  box(1.6, 0.03, 1.1, mat(0xf472b6, 0.95), r, 0.6, 0.02, 0.5);
}

// ---------------- set: jalan ----------------
{
  const r = grp('road');
  const asp = ctex(512, 512, (g, w, h) => { g.fillStyle = '#4b5563'; g.fillRect(0, 0, w, h); for (let i = 0; i < 5000; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.08)'; g.fillRect(rnd() * w, rnd() * h, 3, 3); } });
  asp.wrapS = asp.wrapT = THREE.RepeatWrapping; asp.repeat.set(30, 3);
  const rd = mesh(new THREE.PlaneGeometry(160, 8), mat(0xffffff, 0.95, { map: asp }), r, 25, 0, 0); rd.rotation.x = -Math.PI / 2; rd.castShadow = false;
  for (let x = -20; x < 90; x += 2.4) box(1.2, 0.012, 0.12, mat(0xf1f5f9, 0.7), r, x, 0.01, 0).castShadow = false;
  box(160, 0.18, 3, mat(0x9ca3af, 0.9), r, 25, 0.09, -5.5); box(160, 0.18, 3, mat(0x9ca3af, 0.9), r, 25, 0.09, 5.5);
  const winTex = (a, b) => ctex(128, 256, (g, w, h) => { g.fillStyle = a; g.fillRect(0, 0, w, h); for (let y = 12; y < h - 20; y += 44) for (let x = 14; x < w - 20; x += 40) { g.fillStyle = rnd() > 0.5 ? '#e0f2fe' : '#fde68a'; g.fillRect(x, y, 24, 28); } });
  for (let i = 0; i < 24; i++) {
    const h = 6 + rnd() * 9, w = 3 + rnd() * 2.5, x = -12 + i * 5.2 + rnd();
    const t = winTex(['#94a3b8', '#a5b4c8', '#b6a8a0', '#8fa3b0'][i % 4]); t.repeat.set(1, h / 6);
    box(w, h, 4, mat(0xffffff, 0.8, { map: t }), r, x, h / 2, -10 - rnd() * 3);
  }
  // pohon/tiang lampu
  for (let x = -10; x < 80; x += 9) { cyl(0.05, 0.06, 3.4, mat(0x475569), r, x, 1.7, -4.2); sph(0.16, mat(0xfef3c7, 0.3, { emissive: 0xfff2b0, emissiveIntensity: 0.4 }), r, x, 3.5, -4.2); }
  // mobil antre
  const carAt = (x, z, c, face = 1) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = face > 0 ? 0 : Math.PI; r.add(g); const m = mat(c, 0.35, { metalness: 0.25 }); mesh(new THREE.CapsuleGeometry(0.42, 1.9, 6, 14), m, g, 0, 0.62, 0, 0.0).rotation.z = Math.PI / 2; box(1.4, 0.6, 0.95, mat(0xbfe3f5, 0.15), g, -0.1, 1.15, 0); [-0.9, 0.9].forEach((wx) => [-0.48, 0.48].forEach((wz) => { const w = cyl(0.3, 0.3, 0.2, mat(0x111827, 0.9), g, wx, 0.3, wz); w.rotation.x = Math.PI / 2; })); sph(0.1, mat(0xef4444, 0.3, { emissive: 0xff3322, emissiveIntensity: 0.8 }), g, -1.45, 0.7, 0.3); sph(0.1, mat(0xef4444, 0.3, { emissive: 0xff3322, emissiveIntensity: 0.8 }), g, -1.45, 0.7, -0.3); };
  carAt(17, 1.7, 0x16a34a); carAt(21.5, 1.7, 0xf59e0b); carAt(26, 1.7, 0x6366f1);
  carAt(14, -1.7, 0x0ea5e9, -1); carAt(20, -1.7, 0xe11d48, -1); carAt(5, -1.7, 0xf8fafc, -1);
  carAt(-4, 1.7, 0x94a3b8);
}
const smokeP = Array.from({ length: 7 }, () => { const s = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), new THREE.MeshBasicMaterial({ color: 0xb6bcc6, transparent: true })); scene.add(s); return s; });
const steamP = Array.from({ length: 5 }, () => { const s = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true })); scene.add(s); return s; });

// ---------------- set: klinik ----------------
let clinicLamp;
{
  const r = grp('clinic');
  const fl = ctex(256, 256, (g, w, h) => { g.fillStyle = '#d9d3c5'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,0.08)'; for (let i = 0; i < 8; i++) g.fillRect(0, i * 32, w, 2); for (let i = 0; i < 4; i++) g.fillRect(i * 64, 0, 2, h); });
  fl.wrapS = fl.wrapT = THREE.RepeatWrapping; fl.repeat.set(6, 4);
  const f = mesh(new THREE.PlaneGeometry(16, 10), mat(0xffffff, 0.45, { map: fl }), r, 0, 0, 0); f.rotation.x = -Math.PI / 2; f.castShadow = false;
  box(16, 5, 0.2, mat(0xe6f4ef, 0.95), r, 0, 2.5, -2.6);
  box(16, 1.15, 0.1, mat(0x5fb3a6, 0.8), r, 0, 0.58, -2.46); box(16, 0.07, 0.14, mat(0xf8fafc, 0.7), r, 0, 1.17, -2.46); box(16, 0.1, 0.12, mat(0xb9c4cc, 0.8), r, 0, 0.05, -2.47);
  box(0.2, 5, 10, mat(0xd7ece6, 0.95), r, -4.2, 2.5, 2.4); box(0.2, 5, 10, mat(0xd7ece6, 0.95), r, 4.6, 2.5, 2.4);
  const sign = ctex(512, 100, (g, w, h) => { g.fillStyle = '#0f766e'; rr(g, 0, 0, w, h, 24); g.fill(); g.fillStyle = '#fff'; g.font = '900 56px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('✚ KLINIK BIDAN', w / 2, h / 2 + 3); });
  mesh(new THREE.PlaneGeometry(3.4, 0.66), new THREE.MeshBasicMaterial({ map: sign }), r, 0.1, 3.5, -2.49).castShadow = false;
  const ck = mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.06, 32), mat(0x78350f), r, 0.45, 2.4, -2.5); ck.rotation.x = Math.PI / 2;
  mesh(new THREE.CircleGeometry(0.3, 32), new THREE.MeshBasicMaterial({ color: 0xfffbeb }), r, 0.45, 2.4, -2.46);
  const hand = (len, ang, w) => { const h = box(w, len, 0.02, new THREE.MeshBasicMaterial({ color: 0x2a1f1c }), r, 0.45 + Math.sin(ang) * len / 2, 2.4 + Math.cos(ang) * len / 2, -2.44); h.rotation.z = -ang; };
  hand(0.16, (9 + 10 / 60) / 12 * Math.PI * 2, 0.05); hand(0.25, (10 / 60) * Math.PI * 2, 0.03);
  const poster = ctex(256, 340, (g, w, h) => { g.fillStyle = '#fde2e4'; g.fillRect(0, 0, w, h); g.strokeStyle = '#f9a8d4'; g.lineWidth = 8; g.strokeRect(8, 8, w - 16, h - 16); g.font = '120px system-ui'; g.textAlign = 'center'; g.fillText('🤱', w / 2, 170); g.fillStyle = '#9d174d'; g.font = '800 34px system-ui'; g.fillText('Ibu & Bayi', w / 2, 240); g.font = '700 26px system-ui'; g.fillText('Sehat Selalu', w / 2, 285); });
  mesh(new THREE.PlaneGeometry(0.85, 1.13), new THREE.MeshBasicMaterial({ map: poster }), r, -1.3, 2.35, -2.49).castShadow = false;
  // pintu ruang bersalin
  box(1.5, 2.6, 0.12, mat(0x94a3b8, 0.6), r, 2.2, 1.3, -2.5); box(1.3, 2.4, 0.06, mat(0xf1f5f9, 0.5), r, 2.2, 1.2, -2.43);
  box(0.6, 0.9, 0.04, mat(0xbfe3f5, 0.1, { transparent: true, opacity: 0.8 }), r, 2.2, 1.75, -2.39); box(0.1, 0.5, 0.05, steel0(), r, 1.7, 1.1, -2.38);
  const dsign = ctex(300, 70, (g, w, h) => { g.fillStyle = '#fecaca'; rr(g, 0, 0, w, h, 14); g.fill(); g.fillStyle = '#7f1d1d'; g.font = '900 32px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('RUANG BERSALIN', w / 2, h / 2 + 2); });
  mesh(new THREE.PlaneGeometry(1.2, 0.28), new THREE.MeshBasicMaterial({ map: dsign }), r, 2.2, 2.85, -2.43).castShadow = false;
  clinicLamp = sph(0.1, new THREE.MeshBasicMaterial({ color: 0xef4444 }), r, 2.2, 3.15, -2.45);
  // bangku tunggu
  const wood = mat(0x92400e, 0.7), cush = mat(0x0f766e, 0.85);
  box(2.1, 0.1, 0.62, wood, r, -1.2, 0.46, -1.75); box(2.0, 0.1, 0.56, cush, r, -1.2, 0.56, -1.75); box(2.1, 0.55, 0.08, wood, r, -1.2, 0.95, -2.05); box(2.0, 0.5, 0.06, cush, r, -1.2, 0.95, -2.0);
  [-0.95, 0.95].forEach((x) => box(0.1, 0.46, 0.55, wood, r, -1.2 + x, 0.23, -1.75));
  // meja kecil + tanaman + majalah
  box(0.7, 0.05, 0.5, wood, r, 0.3, 0.55, -1.9); [-0.28, 0.28].forEach((x) => box(0.05, 0.55, 0.45, wood, r, 0.3 + x, 0.27, -1.9));
  box(0.4, 0.03, 0.3, mat(0xfacc15, 0.8), r, 0.25, 0.595, -1.9).rotation.y = 0.2; box(0.38, 0.03, 0.28, mat(0xf472b6, 0.8), r, 0.3, 0.625, -1.88).rotation.y = -0.15;
  cyl(0.15, 0.12, 0.3, mat(0xc2410c, 0.8), r, 3.35, 0.15, -1.9); for (let i = 0; i < 6; i++) { const lf = sph(0.16, mat(0x15803d, 0.8), r, 3.35 + Math.cos(i) * 0.15, 0.55 + i * 0.07, -1.9 + Math.sin(i) * 0.12); lf.scale.set(1, 1.5, 1); }
  cyl(0.16, 0.13, 0.32, mat(0xc2410c, 0.8), r, -3.1, 0.16, -1.95); for (let i = 0; i < 7; i++) { const lf = sph(0.17, mat(0x16a34a, 0.8), r, -3.1 + Math.cos(i * 1.1) * 0.16, 0.6 + i * 0.07, -1.95 + Math.sin(i * 1.1) * 0.12); lf.scale.set(1, 1.5, 1); }
  // lampu plafon
  [-1.5, 1.5].forEach((x) => box(1.2, 0.06, 0.3, new THREE.MeshBasicMaterial({ color: 0xfffbe6 }), r, x, 4.4, -1.6));
}
function steel0() { return mat(0x9ca3af, 0.3, { metalness: 0.8 }); }

// ---------------- set: hadis (bintang) ----------------
let starPts;
{
  const r = grp('had');
  const pos = []; for (let i = 0; i < 260; i++) pos.push((rnd() - 0.5) * 14, (rnd() - 0.3) * 12, -3 - rnd() * 8);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  starPts = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xfef3c7, size: 0.09, transparent: true })); r.add(starPts);
}

// ---------------- set: kantor ----------------
{
  const r = grp('office');
  const carpet = mesh(new THREE.PlaneGeometry(16, 12), mat(0x64748b, 1), r, 0, 0, 0); carpet.rotation.x = -Math.PI / 2;
  box(16, 5, 0.2, mat(0xe7e5e4, 0.95), r, 0, 2.5, -3);
  const wb = ctex(512, 320, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#111827'; g.font = '900 56px system-ui'; g.textAlign = 'center'; g.fillText('RAPAT TIM', w / 2, 80); g.fillStyle = '#7aa5c8'; [200, 150, 90].forEach((l, i) => g.fillRect(60, 130 + i * 50, l * 1.4, 14)); });
  box(2.4, 1.5, 0.06, mat(0x94a3b8, 0.5), r, -1.9, 2.3, -2.88); mesh(new THREE.PlaneGeometry(2.2, 1.35), new THREE.MeshBasicMaterial({ map: wb }), r, -1.9, 2.3, -2.84).castShadow = false;
  box(4.2, 0.1, 1.3, mat(0x7c5a3a, 0.5), r, 0.5, 0.8, -1.0); [-1.4, 2.4].forEach((x) => [-1.5, -0.5].forEach((z) => box(0.1, 0.78, 0.1, mat(0x5b3a29), r, x, 0.39, z)));
  [-0.4, 1.7].forEach((x) => { box(0.7, 0.1, 0.7, mat(0x1f2937, 0.6), r, x, 0.5, -1.95); box(0.7, 0.8, 0.1, mat(0x1f2937, 0.6), r, x, 0.9, -2.3); });
}

// ---------------- set: meja kerja + kartu ----------------
let cardMesh;
{
  const r = grp('desk');
  floorM(0xa16207, r, 14, 10, 0);
  box(14, 5, 0.2, mat(0xfef3c7, 0.95), r, 0, 2.5, -2.4);
  box(2.8, 0.1, 1.1, mat(0x78350f, 0.55), r, 0, 0.8, -0.3); box(2.8, 0.76, 0.1, mat(0x5b3a29, 0.6), r, 0, 0.38, 0.2);
  box(0.1, 0.76, 1.0, mat(0x5b3a29), r, -1.35, 0.38, -0.3); box(0.1, 0.76, 1.0, mat(0x5b3a29), r, 1.35, 0.38, -0.3);
  box(0.7, 0.8, 0.7, mat(0x1f2937, 0.6), r, 0, 0.5, -1.45);
  const ct = ctex(512, 384, (g, w, h) => {
    g.fillStyle = '#fffbeb'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d4af37'; g.lineWidth = 10; g.strokeRect(14, 14, w - 28, h - 28);
    g.fillStyle = '#fecdd3'; rr(g, 38, 50, 170, 200, 14); g.fill(); g.font = '120px system-ui'; g.textAlign = 'center'; g.fillText('👶', 123, 195);
    g.fillStyle = '#7c2d12'; g.font = '800 38px system-ui'; g.fillText('Terima kasih,', 340, 100); g.fillText('Mas Omar 🙏', 340, 148);
    g.fillStyle = '#92400e'; g.font = '700 28px system-ui'; g.fillText('Bayi kami lahir', 340, 205); g.fillText('dengan selamat', 340, 242); g.fillText('- Afkar & Nala', 256, 330);
  });
  cardMesh = mesh(new THREE.PlaneGeometry(1.1, 0.825), new THREE.MeshBasicMaterial({ map: ct, side: THREE.DoubleSide }), r, -0.45, 1.28, -0.05); cardMesh.rotation.set(-0.12, 0.2, 0); cardMesh.castShadow = false;
  box(1.15, 0.03, 0.2, mat(0x78350f), r, -0.7, 0.86, 0.05);
  cyl(0.08, 0.06, 0.2, mat(0xe5e7eb), r, 0.9, 0.95, -0.2);
  [-0.05, 0.05, 0].forEach((dx, i) => { cyl(0.008, 0.008, 0.3, mat(0x15803d), r, 0.9 + dx, 1.18, -0.2 + dx); sph(0.05, mat(0xec4899, 0.5), r, 0.9 + dx * 1.2, 1.36 + i * 0.02, -0.2 + dx); });
}

// ---------------- set: penutup ----------------
{
  const r = grp('end');
  const d = mesh(new THREE.CylinderGeometry(4.5, 4.5, 0.12, 48), mat(0x14532d, 0.9), r, 0, -0.06, 0);
  const pos = []; for (let i = 0; i < 200; i++) pos.push((rnd() - 0.5) * 16, rnd() * 9, -2 - rnd() * 6);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  r.add(new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xfef3c7, size: 0.08, transparent: true, opacity: 0.8 })));
}

// ---------------- background ----------------
const skyTex = ctex(8, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#fb923c'); gr.addColorStop(0.45, '#fdba74'); gr.addColorStop(1, '#fff7ed'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const hadBg = ctex(8, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#04261c'); gr.addColorStop(1, '#064e3b'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const endBg = ctex(8, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1e293b'); gr.addColorStop(1, '#0f766e'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });

// ---------------- util adegan ----------------
const R = (c, x, y, z, ry = 0) => { c.root.visible = true; c.place(x, y, z, ry); };
const HIDE = () => CHARS.forEach((c) => { c.root.visible = false; });
const BIKE_Z = 1.7;
function putBike(b, x, spin = 0, vib = 0, t = 0) { b.g.visible = true; b.g.position.set(x, Math.sin(t * 38) * vib * 0.012, BIKE_Z); b.spin(spin); }
// penumpang di motor (badan menghadap +x); kepala menoleh ke kamera
function ride(c, bx, t, back = 0, p = {}) {
  const rx = bx - 0.1 * BS + back * BS, ry = SEAT_Y - SEATW + 0.03 + Math.sin(t * 16) * 0.004 * (p.bob || 0);
  R(c, rx, ry, BIKE_Z, Math.PI / 2);
  pose(c, { lL: [-1.35, 1.2], lR: [-1.35, 1.2], aL: [-1.2, 0.18, -0.35], aR: [-1.2, 0.18, -0.35], lean: back ? 0.1 : 0.34, hy: -1.0, ...p });
  breathe(c, t);
}
function sitOn(c, x, y, z, ry, t, p = {}) { R(c, x, y - SEATW + 0.02, z, ry); pose(c, { ...SIT, ...p }); breathe(c, t); }
function cam(px, py, pz, lx, ly, lz) { camera.position.set(px, py, pz); camera.lookAt(lx, ly, lz); }
const ground = { x: 11.9, y: 0.2, z: 3.9 };
function setHelmetGround(x = ground.x, z = ground.z, rot = 0.4) { helmet.visible = true; helmet.position.set(x, 0.22, z); helmet.rotation.set(Math.PI * 0.12, rot, 0.25); }
function wearHelmet(c) { c.hair.visible = false; helmet.visible = true; c.head.add(helmet); helmet.scale.setScalar(1); helmet.position.set(0, 0.05, -0.03); helmet.rotation.set(0, 0, 0); }
function dropHelmet() { if (helmet.parent !== scene) { scene.add(helmet); helmet.scale.setScalar(SC); } }
const wp = v3(0, 0, 0);

const STARTS = [0, 4.65, 9.15, 13.65, 18.15, 23.15, 34.15, 38.65, 44.15, 54.15, 74.15, 79.15, 84.15];
let sceneIdx = 0, dimA = 0, dimC = '30,41,59', redA = 0;
function posm(u) { return u < 3 ? 7 * (u - u * u / 6) : 10.5 + 0.35 * (u - 3); }
const STALL_X = 13.9, OB_X = 10.65;

function update(t) {
  let i = 0; while (i < STARTS.length - 1 && t >= STARTS[i + 1]) i++;
  sceneIdx = i; dimA = 0; redA = 0;
  Object.entries(sets).forEach(([k, g]) => { g.visible = false; });
  HIDE(); bikeO.g.visible = bikeS.g.visible = false; smokeP.forEach((s) => { s.visible = false; }); steamP.forEach((s) => { s.visible = false; });
  dropHelmet(); helmet.visible = false; CHARS.forEach((c) => { c.tint = 0; c.mood = 'smile'; c.hair.visible = true; }); baby.visible = false; nala.belly.visible = i <= 7;
  scene.background = skyTex; sun.intensity = 2.4; hemi.intensity = 1.2;
  const road = () => { sets.road.visible = true; sun.position.set(14, 8, 8); sun.target.position.set(11, 0, 1.7); scene.background = skyTex; };
  const afkarNala = (mx, ta) => {
    ride(afkar, mx, ta, 0, { lean: 0.2, aL: [-1.2, 0.18, -0.35], aR: [-0.9, 0.5, -0.6] }); ride(nala, mx, ta, -0.62, { lean: 0.05, aL: [-0.6, 0.15, -0.5], aR: [-0.6, 0.15, -0.5] });
    afkar.mood = 'sad'; nala.mood = 'sad';
  };
  const smoke = (x, y, z, t) => smokeP.forEach((s, k) => { const u = (t * 0.5 + k / 7) % 1; s.visible = true; s.position.set(x - u * 0.5, y + u * 1.7, z + Math.sin(t * 2 + k) * 0.1); s.scale.setScalar(0.5 + u * 2.2); s.material.opacity = (1 - u) * 0.65; });
  switch (i) {
    case 0: { // kamar: panik
      sets.room.visible = true; scene.background = new THREE.Color(0xddd6fe); sun.position.set(204, 8, 6); sun.target.position.set(200, 0, 0);
      omar.mood = 'panik'; const sh = Math.sin(t * 32) * 0.015;
      R(omar, 200.7 + sh, 0, -0.3, -0.25); stand(omar, t, { aL: [-2.5, 0.6, -2.2], aR: [-2.5, 0.6, -2.2], lL: [0.05, 0], lR: [-0.05, 0], lean: -0.05 + Math.sin(t * 20) * 0.02, hx: Math.sin(t * 14) * 0.05 });
      const k = easeInOutCubic(progress(t, 0, 4.6)); cam(lerp(200.9, 200.7, k), 1.55, lerp(5.2, 4.2, k), 200.6, 1.2, -0.4);
      break;
    }
    case 1: { // ngebut lalu macet
      road(); const u = t - 4.65, pos = posm(u), bx = OB_X + 0.15 - 11.025 + pos, v = u < 3 ? 7 * (1 - u / 3) + 0.35 : 0.35;
      putBike(bikeO, bx, pos, 0.2, t); ride(omar, bx, t, 0, { bob: Math.min(1, v / 3) });
      omar.mood = v > 2 ? 'panik' : 'flat'; wearHelmet(omar);
      putBike(bikeS, STALL_X, 0, 0.3, t); afkarNala(STALL_X, t);
      cam(bx + 1.6, 1.7, 9.4, bx + 0.9, 1.15, BIKE_Z);
      break;
    }
    case 2: { // motor mogok di depan
      road(); const bx = OB_X + 0.15; putBike(bikeO, bx, 0, 0.2, t); ride(omar, bx, t); omar.mood = 'flat'; wearHelmet(omar);
      putBike(bikeS, STALL_X, 0, 0.5, t); afkarNala(STALL_X, t); smoke(STALL_X - 1.0, 0.6, BIKE_Z, t);
      const k = progress(t, 9.15, 13.65); cam(lerp(12.6, 12.4, k), 1.8, lerp(14.0, 12.6, k), 12.3, 1.1, BIKE_Z);
      break;
    }
    case 3: { // klakson: wajah memerah
      road(); const bx = OB_X + 0.15; putBike(bikeO, bx, 0, 0.5, t); ride(omar, bx, t, 0, { hy: -0.95 });
      omar.mood = t > 16.3 ? 'marah' : 'kesal'; omar.tint = progress(t, 13.9, 18) * 0.85; wearHelmet(omar);
      putBike(bikeS, STALL_X, 0, 0.3, t); afkarNala(STALL_X, t); smoke(STALL_X - 1.0, 0.6, BIKE_Z, t);
      steamP.forEach((s, k) => { const u = (t * 0.9 + k / 5) % 1; s.visible = t > 15; s.position.set(bx - 0.3 + (k - 2) * 0.12, 2.15 + u * 0.7, BIKE_Z + 0.45); s.scale.setScalar(0.7 + u * 1.6); s.material.opacity = (1 - u) * 0.8; });
      redA = progress(t, 13.9, 18) * 0.5;
      const k = progress(t, 13.65, 18.15); cam(lerp(10.0, 10.4, k), 1.95, lerp(6.9, 6.0, k), bx + 0.3, 1.75, BIKE_Z);
      break;
    }
    case 4: { // marah, lempar helm
      road(); putBike(bikeO, OB_X, 0, 0, t); putBike(bikeS, STALL_X, 0, 0.3, t); afkarNala(STALL_X, t); smoke(STALL_X - 1.0, 0.6, BIKE_Z, t);
      omar.mood = 'marah'; omar.tint = 0.85; const sh = t < 23 ? Math.sin(t * 40) * 0.012 : 0;
      const omarPose = (tt) => {
        R(omar, 10.3 + sh, 0, 3.6, 0.55);
        let aR;
        if (tt < 20.4) aR = [-1.4 + Math.sin(tt * 18) * 0.12, 0.5, -0.2];
        else if (tt < 21.0) { const k = progress(tt, 20.4, 21.0); aR = [lerp(-1.4, 1.3, k), 0.7, lerp(-0.2, -0.9, k)]; }
        else { const k = easeInOutCubic(progress(tt, 21.0, 21.25)); aR = [lerp(1.3, -1.7, k), 0.5, lerp(-0.9, -0.1, k)]; }
        stand(omar, tt, { aL: [-0.2, 0.7, -1.3], aR, hy: 0.3 + Math.sin(tt * 30) * 0.03, lean: tt > 20.9 && tt < 21.4 ? 0.25 : 0 });
      };
      omarPose(t);
      if (t < 21.1) { dropHelmet(); omar.root.updateMatrixWorld(true); omar.arms[1].hand.getWorldPosition(wp); helmet.visible = true; helmet.position.copy(wp).add(v3(0.12, 0.12, 0)); helmet.rotation.set(0, 0.5, 0); }
      else {
        omarPose(21.1); omar.root.updateMatrixWorld(true); omar.arms[1].hand.getWorldPosition(wp); const p0 = wp.clone(); omarPose(t);
        const q = clamp((t - 21.1) / 0.85, 0, 1), tgt = v3(ground.x, 0.22, ground.z); helmet.visible = true;
        helmet.position.lerpVectors(p0, tgt, q); helmet.position.y = lerp(p0.y, tgt.y, q) + Math.sin(q * Math.PI) * 1.5; helmet.rotation.set(q * 11, q * 6 + 0.4, q * 5);
        if (q >= 1) setHelmetGround();
      }
      const k = progress(t, 18.15, 23.15); cam(lerp(11.6, 12.0, k), 1.7, lerp(13.4, 12.2, k), 12.0, 1.2, 2.4);
      break;
    }
    case 5: { // twist: Afkar dan Nala
      road(); putBike(bikeO, OB_X, 0, 0, t); putBike(bikeS, STALL_X, 0, 0.2, t); setHelmetGround();
      R(omar, 11.9, 0, 3.4, 0.5); omar.mood = 'flat'; stand(omar, t, { aL: [0, 0.1, 0], aR: [0, 0.1, 0] });
      R(afkar, 13.1, 0, 3.1, -0.15); afkar.mood = 'sad'; stand(afkar, t, { aL: [-0.9, 0.35, -1.3], aR: [-0.6, 0.45, -1.0], lean: 0.05 });
      sitOn(nala, STALL_X - 0.55, SEAT_Y, BIKE_Z + 0.12, 0, t, { aL: [-0.95, 0.5, -1.2], aR: [-0.95, 0.5, -1.2], hy: 0.1, lean: 0.08 });
      nala.mood = 'sad'; smoke(STALL_X - 1.0, 0.6, BIKE_Z, t);
      const k = easeInOutCubic(progress(t, 23.15, 34.15)); cam(12.8, lerp(1.9, 1.55, k), lerp(10.4, 8.2, k), 12.8, lerp(1.4, 1.2, k), 2.6);
      break;
    }
    case 6: { // hening
      road(); dimA = 0.5; dimC = '15,23,42'; putBike(bikeO, OB_X, 0, 0, t); putBike(bikeS, STALL_X, 0, 0, t); setHelmetGround(10.5, 3.8);
      R(omar, 10.4, 0, 3.2, 0.2); omar.mood = 'flat'; stand(omar, t, { aL: [0, 0.1, 0], aR: [0, 0.1, 0], hx: 0.12 });
      const k = progress(t, 34.15, 38.65); cam(10.35, 1.45, lerp(6.8, 5.7, k), 10.4, lerp(1.3, 1.15, k), 3.3);
      break;
    }
    case 7: { // Omar menolong
      road(); putBike(bikeS, STALL_X, 0, 0.2, t); smoke(STALL_X - 1.0, 0.6, BIKE_Z, t);
      const w1 = progress(t, 38.65, 40.1), w2 = easeInOutCubic(progress(t, 40.4, 41.6));
      putBike(bikeO, OB_X, 0, 0.3, t);
      R(afkar, 14.6, 0, 3.0, -0.4); afkar.mood = 'happy'; stand(afkar, t, { aL: [-0.4, 0.3, -0.5], aR: [-2.3 + Math.sin(t * 6) * 0.1, 0.4, -0.3] });
      if (t < 40.4) {
        omar.mood = 'flat'; R(omar, 10.4, 0, 3.2, 0.3); stand(omar, t, { lean: 0.9 * Math.sin(w1 * Math.PI * 0.5), aL: [-1.4, 0.2, -0.3], aR: [-1.4, 0.2, -0.3], lL: [-0.5 * w1, 0.5 * w1], lR: [-0.5 * w1, 0.5 * w1] });
        if (t < 40.0) setHelmetGround(10.5, 3.8); else wearHelmet(omar);
        sitOn(nala, STALL_X - 0.55, SEAT_Y, BIKE_Z + 0.12, 0, t, { aL: [-0.95, 0.5, -1.2], aR: [-0.95, 0.5, -1.2] }); nala.mood = 'sad';
      } else {
        wearHelmet(omar); omar.mood = t > 41 ? 'talk' : 'smile'; nala.mood = 'smile';
        if (t < 41.6) {
          const wx = lerp(10.4, OB_X - 0.2, w2), wz = lerp(3.2, BIKE_Z + 0.2, w2); R(omar, wx, 0, wz, lerp(0.3, 1.3, w2)); pose(omar, walk(t, {}, 10));
          const nx = lerp(STALL_X - 0.55, OB_X - 0.8, w2), nz = lerp(BIKE_Z + 0.12, BIKE_Z + 0.5, w2); R(nala, nx, 0, nz, lerp(0, 1.4, w2)); pose(nala, walk(t, { aL: [-0.9, 0.5, -1.2], aR: [-0.9, 0.5, -1.2] }, 8));
        } else { ride(omar, OB_X, t, 0, { hy: -0.9 }); ride(nala, OB_X, t, -0.62, { hy: -0.9 }); omar.mood = 'talk'; }
      }
      const k = progress(t, 38.65, 44.15); cam(lerp(11.8, 12.2, k), 1.8, lerp(11.2, 9.8, k), 12.2, 1.1, 2.4);
      break;
    }
    case 8: { // klinik
      sets.clinic.visible = true; scene.background = new THREE.Color(0xe6f4ef); sun.position.set(404, 9, 6); sun.target.position.set(400, 0, 0);
      clinicLamp.material.color.set(t > 52.4 ? 0x22c55e : Math.sin(t * 5) > 0 ? 0xef4444 : 0x7f1d1d);
      omar.mood = t > 50 ? 'smile' : 'flat'; sitOn(omar, 398.7, 0.5, -1.55, 0, t, { aL: [-0.5, 0.15, -0.9], aR: [-0.5, 0.15, -0.9] });
      const px = 401.2 + Math.sin(t * 1.3) * 0.55, dir = Math.cos(t * 1.3) > 0 ? 0.9 : -0.9;
      R(afkar, px, 0, -0.5, dir); afkar.mood = t > 52 ? 'happy' : 'sad'; pose(afkar, walk(t, { aL: [-0.5, 0.2, -1.2], aR: [-0.4, 0.2, -1.3] }, 5)); breathe(afkar, t);
      cam(400.4, 1.55, 7.4, 400.4, 1.4, -1.5);
      break;
    }
    case 9: { // hadis
      sets.had.visible = true; scene.background = hadBg; starPts.rotation.z = t * 0.02;
      cam(600, 0, 6, 600, 0, -3);
      break;
    }
    case 10: { // kantor
      sets.office.visible = true; scene.background = new THREE.Color(0xe7e5e4); sun.position.set(804, 9, 6); sun.target.position.set(800, 0, 0);
      const x = lerp(797.0, 799.2, easeInOutCubic(progress(t, 74.4, 76.4))), walking = t < 76.4;
      R(omar, x, 0, 0.9, 0.2); omar.mood = 'smile'; if (walking) pose(omar, walk(t, {}, 10)); else stand(omar, t);
      sitOn(bos, 801.7, 0.55, -1.8, 0.05, t, { aL: [-0.8, 0.2, -0.6], aR: [-0.8, 0.2, -0.6] }); bos.mood = 'flat';
      sitOn(rekan, 799.6, 0.55, -1.8, -0.1, t, { aL: [-0.8, 0.2, -0.6], aR: [-0.8, 0.2, -0.6] }); rekan.mood = 'flat';
      if (t > 76.6 && t < 78.5) bos.mood = 'talk';
      cam(800.3, 1.7, 8.2, 800.3, 1.15, -1);
      break;
    }
    case 11: { // meja dan kartu
      sets.desk.visible = true; scene.background = new THREE.Color(0xfef3c7); sun.position.set(1004, 9, 6); sun.target.position.set(1000, 0, 0);
      omar.mood = 'happy'; sitOn(omar, 1000.0, 0.5, -1.45, 0, t, { aL: [-1.0, 0.2, -0.8], aR: [-1.0, 0.2, -0.8] });
      const k = easeInOutCubic(progress(t, 79.6, 80.5)); cardMesh.position.y = lerp(0.5, 1.28, k); cardMesh.visible = k > 0.01;
      cam(999.9, 1.7, 5.0, 999.9, 1.2, -0.5);
      break;
    }
    default: { // penutup
      sets.end.visible = true; scene.background = endBg; sun.position.set(1204, 9, 6); sun.target.position.set(1200, 0, 0);
      R(omar, 1198.9, 0, 0, 0.25); omar.mood = 'smile'; stand(omar, t, { aL: [0, 0.1, 0], aR: [-0.9, 0.4, -0.7] });
      R(afkar, 1200.0, 0, 0, 0); afkar.mood = 'happy'; stand(afkar, t, { aL: [-0.2, 0.25, 0], aR: [-2.4 + Math.sin(t * 5) * 0.15, 0.4, -0.3] });
      R(nala, 1201.1, 0, 0, -0.25); nala.mood = 'happy'; baby.visible = true; stand(nala, t, { aL: [-1.15, -0.32, -1.3], aR: [-1.15, -0.32, -1.3] });
      const a = 0.35 * Math.sin((t - 84.15) * 0.45); cam(1200 + Math.sin(a) * 7.4, 1.6, Math.cos(a) * 7.4, 1200, 1.05, 0);
    }
  }
  CHARS.forEach((c) => { if (c.root.visible) c.face(t); });
}

// ---------------- overlay 2D ----------------
const comp = $('compositeCanvas'), ctx = comp.getContext('2d');
function txt(s, x, y, size, color, weight = 700, align = 'center', max) { ctx.font = `${weight} ${size}px system-ui`; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y, max); }
function box2(x, y, w, h, r, fill) { rr(ctx, x, y, w, h, r); ctx.fillStyle = fill; ctx.fill(); }
function bubble(t, at, s, x, y, w, color = '#fff', ink = '#111827') {
  const k = easeInOutCubic(progress(t, at, at + 0.35)); if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  box2(-w / 2, -55, w, 110, 50, color);
  ctx.beginPath(); ctx.moveTo(-30, 50); ctx.lineTo(0, 100); ctx.lineTo(40, 50); ctx.fillStyle = color; ctx.fill();
  txt(s, 0, 2, 42, ink, 700, 'center', w - 50);
  ctx.restore();
}
const label = (t, at, s, y = 235, c = '#fde047') => { const k = easeInOutCubic(progress(t, at, at + 0.5)); if (k <= 0) return; ctx.globalAlpha = k; box2(150, y - 55, 780, 110, 55, 'rgba(15,23,42,0.88)'); txt(s, 540, y + 2, 44, c, 800, 'center', 720); ctx.globalAlpha = 1; };
function dim(a, c) { ctx.fillStyle = `rgba(${c},${a})`; ctx.fillRect(0, 0, W, H); }
function vignette(a) { const g = ctx.createRadialGradient(540, 960, 300, 540, 960, 1200); g.addColorStop(0, 'rgba(220,38,38,0)'); g.addColorStop(1, `rgba(220,38,38,${a})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
function hadithCard(t) {
  const lines = [[54.5, 'Seorang laki-laki meminta wasiat', 44, '#fff', 340], [59.4, '"Janganlah engkau marah!"', 62, '#fde047', 470], [63.6, 'Diulang berkali-kali.', 44, '#fff', 610], [64.8, 'Jawabannya tetap sama.', 44, '#fff', 675], [68.0, '"Orang kuat bukanlah yang', 48, '#bbf7d0', 790], [69.4, 'pandai bergulat, tetapi yang mampu', 48, '#bbf7d0', 850], [71.4, 'menguasai dirinya ketika marah."', 48, '#fde047', 910]];
  rr(ctx, 60, 240, 960, 820, 60); ctx.fillStyle = 'rgba(2,20,15,0.6)'; ctx.fill(); ctx.strokeStyle = '#d4af37'; ctx.lineWidth = 5; ctx.stroke();
  lines.forEach(([at, s, size, c, y]) => { const k = easeInOutCubic(progress(t, at, at + 0.6)); ctx.globalAlpha = k; txt(s, 540, y + (1 - k) * 28, size, c, 800, 'center', 880); ctx.globalAlpha = 1; });
  [[60.2, 'HR. Bukhari no. 6116', 540], [72.6, 'HR. Bukhari 6114 dan Muslim 2609', 1000]].forEach(([at, s, y]) => { ctx.globalAlpha = progress(t, at, at + 0.6); txt(s, 540, y, 30, '#d4af37', 700); ctx.globalAlpha = 1; });
}
function overlay(t) {
  switch (sceneIdx) {
    case 0: label(t, 0.6, 'Alarm tidak bunyi', 235); bubble(t, 1.0, 'Hah?! Jam 7.45?!', 270, 420, 520); bubble(t, 2.9, 'Hari ini rapat penting!', 300, 590, 640, '#fecaca', '#7f1d1d'); break;
    case 1: label(t, 5.0, '07.52  Jalan raya, macet total', 235); bubble(t, 6.2, 'Duh, macet banget!', 560, 480, 620); break;
    case 2: label(t, 9.6, 'Satu motor mogok di depan', 235, '#f87171'); { const k = progress(t, 10.2, 10.8); ctx.globalAlpha = k; txt('MOGOK', 540, 640 + Math.sin(t * 6) * 8, 130, '#fde047', 900); ctx.globalAlpha = 1; } break;
    case 3: [14, 15.2, 16.4, 17.4].forEach((a, i) => { const u = progress(t, a, a + 0.5); if (u > 0 && u < 1) { ctx.globalAlpha = 1 - u; txt('TIIIN!', 760 - i * 30, 500 - i * 40 - u * 40, 110 + u * 40, '#fde047', 900); ctx.globalAlpha = 1; } }); vignette(redA); break;
    case 4: vignette(0.4); bubble(t, 18.4, 'WOY! MINGGIR!', 540 + (t < 20 ? Math.sin(t * 50) * 4 : 0), 250, 780, '#dc2626', '#fff'); bubble(t, 20.2, 'Kalau mogok jangan di tengah jalan!', 540, 420, 960, '#fff', '#991b1b'); break;
    case 5: dim(0.25, '30,41,59'); bubble(t, 23.8, 'Maaf, Mas...', 540, 250, 440); bubble(t, 29.6, 'Istri saya mau melahirkan,', 540, 250, 820); bubble(t, 31.6, 'motornya mati di sini.', 540, 400, 700); break;
    case 6: dim(0.45, '15,23,42'); bubble(t, 35.0, '...', 540, 300, 260); { const k = progress(t, 34.5, 35.5); ctx.globalAlpha = k; txt('Hening.', 540, 640, 90, '#e2e8f0', 900); ctx.globalAlpha = 1; } break;
    case 7: bubble(t, 41.2, 'Naik, Mas. Saya antar.', 540, 290, 720, '#bbf7d0', '#14532d'); break;
    case 8: {
      const k = easeInOutCubic(progress(t, 49.4, 50.0)); if (k > 0) { ctx.save(); ctx.translate(330, 760); ctx.scale(k, k); box2(-230, -90, 460, 180, 30, '#0f172a'); txt('📞 12 panggilan', 0, -28, 44, '#fff', 800, 'center', 420); txt('tak terjawab', 0, 28, 44, '#f87171', 800, 'center', 420); ctx.restore(); }
      label(t, 44.5, 'Klinik Bidan, 09.10', 235);
      bubble(t, 52.4, 'Oeeekk! Oeeekk!', 730, 640, 600, '#fde68a', '#78350f');
      break;
    }
    case 9: hadithCard(t); break;
    case 10: bubble(t, 76.6, 'Omar, kamu terlambat.', 700, 250, 720); bubble(t, 77.8, 'Maaf, Pak.', 300, 760, 400, '#bbf7d0', '#14532d'); break;
    case 11: break;
    default: {
      const line = (at, s, y, c, size = 58) => { const q = easeInOutCubic(progress(t, at, at + 0.7)); ctx.globalAlpha = q; txt(s, 540, y + (1 - q) * 25, size, c, 900, 'center', 960); ctx.globalAlpha = 1; };
      line(84.5, 'Marahmu cuma lima menit.', 330, '#fff'); line(86.8, 'Tapi tangis orang lain', 430, '#fde047'); line(88.2, 'bisa membekas sepanjang hari.', 510, '#fde047');
    }
  }
  if (sceneIdx !== 9) { const cut = progress(t, STARTS[sceneIdx], STARTS[sceneIdx] + 0.35); if (cut < 1 && t > 0.3) { ctx.fillStyle = `rgba(3,7,18,${1 - cut})`; ctx.fillRect(0, 0, W, H); } }
  if (dimA && sceneIdx !== 6) dim(dimA, dimC);
  rr(ctx, 34, 74, 70 * (wmLight.naturalWidth / (wmLight.naturalHeight || 1)) + 32, 102, 30); ctx.fillStyle = 'rgba(15,23,42,0.6)'; ctx.fill();
  if (wmLight.complete && wmLight.naturalWidth) ctx.drawImage(wmLight, 50, 90, 70 * (wmLight.naturalWidth / wmLight.naturalHeight), 70);
}
function render(t) {
  update(t); renderer.render(scene, camera);
  ctx.drawImage(gl, 0, 0); overlay(t);
  drawSubtitles(ctx, SUBS, t, W, H, { y: H * 0.79, fontSize: 46, lineHeight: 58 });
}

// ---------------- audio: voiceover + efek suara ----------------
const vo = new Audio('/assets/audio/jangan-marah.mp3');
let hasVo = false, actx = null, bus, dest;
vo.addEventListener('canplaythrough', () => { hasVo = true; $('statusBox').textContent = 'Siap! Voiceover terpasang.'; }, { once: true });
function initAudio() {
  if (actx) { actx.resume(); return; }
  actx = new AudioContext(); dest = actx.createMediaStreamDestination();
  bus = actx.createGain(); bus.gain.value = 0.6; bus.connect(actx.destination); bus.connect(dest);
  const src = actx.createMediaElementSource(vo); src.connect(actx.destination); src.connect(dest);
}
function tone(freq, dur, vol, to = freq) {
  const o = actx.createOscillator(), g = actx.createGain(), at = actx.currentTime;
  o.frequency.setValueAtTime(freq, at); o.frequency.exponentialRampToValueAtTime(to, at + dur);
  g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(0.001, at + dur);
  o.connect(g).connect(bus); o.start(at); o.stop(at + dur);
}
const pop = () => tone(700, 0.2, 0.15, 1000);
const soft = () => { tone(392, 2.2, 0.07); tone(523, 2.2, 0.05); };
const low = () => tone(98, 2.5, 0.3, 65);
const ding = () => { tone(880, 0.9, 0.12); tone(1320, 1.2, 0.08); };
const honk = () => { tone(380, 0.25, 0.16); setTimeout(() => tone(380, 0.25, 0.16), 330); };
const EVENTS = [[0.3, low], [1.0, pop], [9.8, low], [14, honk], [15.2, honk], [16.4, honk], [17.4, honk], [18.6, low], [21.6, pop], [23.6, soft], [34.4, soft], [41.2, pop], [44.6, pop], [49.5, pop], [52.5, ding],
  [59.5, ding], [63.5, ding], [68, ding], [76.6, pop], [79.7, ding], [84.5, soft]];

// ---------------- loop & kontrol ----------------
let time = Number(params.get('t')) || 0, prev = time, playing = !params.has('t'), last = performance.now(), recorder = null, prog = null;
const playVo = () => { if (hasVo && time < vo.duration) { vo.currentTime = time; vo.play().catch(() => {}); } };
function seek(t) { time = prev = t; if (playing) playVo(); else vo.pause(); }
function tick(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (playing) {
    time = hasVo && !vo.paused && !vo.ended ? vo.currentTime : time + dt;
    const from = prev < 0 ? -1 : toScene(prev), to = toScene(time);
    if (actx) EVENTS.forEach(([at, fn]) => { if (at > from && at <= to) fn(); });
    prev = time;
    if (time >= DURATION) { if (recorder) { recorder.stop(); recorder = null; playing = false; vo.pause(); time = DURATION; } else { seek(0); prev = -1; } }
  }
  render(toScene(time));
  $('scrubber').value = time; $('timeLabel').textContent = `${time.toFixed(2)}s / ${DURATION}s`;
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
$('playBtn').onclick = () => { initAudio(); playing = !playing; $('playBtn').textContent = playing ? 'Pause' : 'Play'; seek(time); };
$('restartBtn').onclick = () => { initAudio(); playing = true; $('playBtn').textContent = 'Pause'; seek(0); prev = -1; };
$('scrubber').oninput = (e) => seek(Number(e.target.value));
comp.onclick = () => { initAudio(); seek(time); };
$('recordBtn').onclick = () => {
  if (recorder) return;
  initAudio(); playing = true; seek(0); prev = -1;
  const stream = new MediaStream([...comp.captureStream(30).getVideoTracks(), ...dest.stream.getAudioTracks()]);
  const mime = recMime(true), name = 'jangan-marah-3d.' + REC_EXT, chunks = [];
  recorder = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 8000000 });
  prog = startRecordProgress({ anchor: $('statusBox'), duration: DURATION, fileName: name, getTime: () => time });
  recorder.ondataavailable = (e) => e.data.size && chunks.push(e.data);
  recorder.onstop = () => {
    prog.finishing();
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(chunks, { type: mime })); a.download = name; a.click();
    prog.done();
  };
  recorder.start(250);
};

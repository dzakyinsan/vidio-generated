import { makeTokoh } from '/src/engine/characters2d.js';
import { drawSubtitles } from '/src/engine/subtitle.js';
import { drawRoundedRect as rr } from '/src/engine/shapes.js';
import { clamp, easeInOutCubic, lerp, progress } from '/src/engine/math.js';
import { startRecordProgress, recMime, REC_EXT } from '/src/engine/recordProgress.js';
import { MARAH_SUBTITLES as SUBS } from '/src/scenes/janganMarahSubtitles.js';

const $ = (id) => document.getElementById(id);
const W = 1080, H = 1920, DURATION = 87.4;
// Peta [waktu audio, waktu adegan]; agar tiap kalimat adegan jatuh tepat saat diucapkan.
const WARP = [[0, 0], [0.06, 0.3], [5.52, 4.5], [5.86, 4.8], [9.68, 9], [10.04, 9.3], [12.68, 13.5], [13.08, 13.8], [17.26, 18], [17.6, 18.3], [20.42, 23], [20.82, 23.3], [27.16, 29], [27.64, 29.3], [31.56, 34], [32, 34.3], [37.18, 38.5], [37.62, 38.8], [41.54, 44], [42.08, 44.3], [46.74, 49], [47.1, 49.3], [51.62, 54], [52.04, 54.3], [55.06, 59], [55.44, 59.3], [57.88, 63], [58.28, 63.3], [62.54, 67.5], [62.88, 67.8], [70.84, 74], [71.22, 74.3], [77.36, 79], [77.74, 79.3], [82.12, 84], [82.54, 84.3], [87.2, 90], [87.4, 90.5]];
function toScene(a) {
  let i = 0; while (i < WARP.length - 2 && a > WARP[i + 1][0]) i++;
  const [a0, s0] = WARP[i], [a1, s1] = WARP[i + 1];
  return s0 + clamp((a - a0) / (a1 - a0 || 1), 0, 1) * (s1 - s0);
}
const canvas = $('c'), ctx = canvas.getContext('2d');
const fade = (t, a, b, c, d) => progress(t, a, b) * (1 - progress(t, c, d));
const TINI = { hijab: '#7c3aed', dress: '#a78bfa' }, SITI = { hijab: '#0f766e', dress: '#5eead4' };
const MUKENA = { hijab: '#fdfcf7', dress: '#f1ede0' };
const SKIN = '#f2c29b', INK = '#3b2a22';

function ell(x, y, rx, ry, fill, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill(); }
function box(x, y, w, h, r, fill) { rr(ctx, x, y, w, h, r); ctx.fillStyle = fill; ctx.fill(); }
function txt(s, x, y, size, color, weight = 700, align = 'center', max) { ctx.font = `${weight} ${size}px system-ui`; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y, max); }
function sky(a, b) { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, a); g.addColorStop(1, b); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }

// tokoh: (x, y) = titik kaki
function woman(t, x, y, s, look, o = {}) {
  const { mood = 'smile', tears = false, pray = false, flip = 1 } = o;
  ctx.save(); ctx.translate(x, y + Math.sin(t * 2 + x) * 4); ctx.scale(s * flip, s);
  ell(0, 6, 190, 28, 'rgba(0,0,0,0.16)');
  ctx.beginPath(); ctx.moveTo(-95, -430); ctx.quadraticCurveTo(-190, -200, -175, 0); ctx.lineTo(175, 0); ctx.quadraticCurveTo(190, -200, 95, -430); ctx.closePath(); ctx.fillStyle = look.dress; ctx.fill();
  ell(0, -560, 172, 205, look.hijab);
  ctx.beginPath(); ctx.moveTo(-160, -490); ctx.quadraticCurveTo(-220, -290, 0, -255); ctx.quadraticCurveTo(220, -290, 160, -490); ctx.closePath(); ctx.fillStyle = look.hijab; ctx.fill();
  ell(0, -550, 122, 140, SKIN);
  ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.lineCap = 'round';
  const blink = (t + x * 0.01) % 3.6 < 0.14, closed = blink || pray || mood === 'cry';
  [-48, 48].forEach((ex, i) => {
    if (closed) { ctx.beginPath(); ctx.arc(ex, -572, 22, 0.2, Math.PI - 0.2); ctx.stroke(); }
    else { ell(ex, -568, 17, 23, INK); ell(ex + 6, -578, 6, 6, '#fff'); }
    const d = mood === 'sad' || mood === 'cry' ? (i ? -18 : 18) : mood === 'sly' ? (i ? -16 : 16) : 0;
    ctx.beginPath(); ctx.moveTo(ex - 26, -622 + d); ctx.lineTo(ex + 26, -622 - d); ctx.stroke();
  });
  ell(-78, -510, 28, 17, 'rgba(244,114,114,0.35)'); ell(78, -510, 28, 17, 'rgba(244,114,114,0.35)');
  if (mood === 'talk') ell(0, -470, 34, 16 + Math.abs(Math.sin(t * 9)) * 26, '#8f3b3b');
  else if (mood === 'sly') { ctx.beginPath(); ctx.moveTo(-42, -470); ctx.quadraticCurveTo(10, -450, 52, -498); ctx.stroke(); }
  else if (mood === 'sad' || mood === 'cry') { ctx.beginPath(); ctx.arc(0, -438, 42, Math.PI + 0.5, -0.5); ctx.stroke(); }
  else if (mood === 'flat') { ctx.beginPath(); ctx.moveTo(-34, -468); ctx.lineTo(34, -468); ctx.stroke(); }
  else { ctx.beginPath(); ctx.arc(0, -500, 52, 0.55, Math.PI - 0.55); ctx.stroke(); }
  if (tears) [-48, 48].forEach((ex, i) => { const u = (t * 0.6 + i * 0.45) % 1; ctx.globalAlpha = 1 - u; ell(ex, -535 + u * 190, 16, 25, '#60a5fa'); ctx.globalAlpha = 1; });
  if (pray) { const up = -300 + Math.sin(t * 1.6) * 8; ell(-55, up, 52, 72, SKIN, 0.35); ell(55, up, 52, 72, SKIN, -0.35); }
  ctx.restore();
}
function child(t, x, y, s, asleep = false) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (asleep) ctx.rotate(-Math.PI / 2);
  box(-105, -300, 210, 300, 80, '#fb923c');
  ell(0, -400, 135, 140, SKIN);
  ctx.beginPath(); ctx.arc(0, -425, 140, Math.PI, 0); ctx.fillStyle = INK; ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.lineCap = 'round';
  [-48, 48].forEach((ex) => { if (asleep) { ctx.beginPath(); ctx.arc(ex, -395, 22, 0.2, Math.PI - 0.2); ctx.stroke(); } else { ell(ex, -390, 19, 26, INK); ell(ex + 7, -401, 7, 7, '#fff'); } });
  ctx.beginPath(); if (asleep) ctx.arc(0, -340, 30, 0.6, Math.PI - 0.6); else ctx.arc(0, -300, 36, Math.PI + 0.6, -0.6); ctx.stroke();
  ctx.restore();
}
function mosque(x, y, s, color = '#e7dcc3', dome = '#15803d') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  box(-330, -330, 660, 330, 12, color);
  ctx.beginPath(); ctx.arc(0, -330, 210, Math.PI, 0); ctx.fillStyle = dome; ctx.fill();
  box(-8, -625, 16, 90, 8, '#facc15'); ell(0, -640, 34, 34, '#facc15');
  [-410, 410].forEach((mx) => { box(mx - 45, -670, 90, 670, 14, color); ctx.beginPath(); ctx.moveTo(mx - 70, -670); ctx.lineTo(mx, -810); ctx.lineTo(mx + 70, -670); ctx.fillStyle = dome; ctx.fill(); });
  [-200, 0, 200].forEach((dx) => { box(dx - 65, -210, 130, 210, 60, '#5b4632'); });
  ctx.restore();
}
function bubble(t, at, s, x, y, w, color = '#fff', ink = '#111827') {
  const k = easeInOutCubic(progress(t, at, at + 0.35)); if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  box(-w / 2, -55, w, 110, 50, color);
  ctx.beginPath(); ctx.moveTo(-30, 50); ctx.lineTo(0, 100); ctx.lineTo(40, 50); ctx.fillStyle = color; ctx.fill();
  txt(s, 0, 2, 42, ink, 700, 'center', w - 50);
  ctx.restore();
}
function stall(t, x, y, full = 1) {
  box(x - 340, y - 700, 24, 700, 8, '#7c5a3a'); box(x + 316, y - 700, 24, 700, 8, '#7c5a3a');
  for (let i = 0; i < 7; i++) box(x - 385 + i * 110, y - 780, 110, 130, 30, i % 2 ? '#fff7ed' : '#dc2626');
  box(x - 270, y - 615, 540, 90, 18, '#fde68a'); txt('GORENGAN BU SITI', x, y - 570, 42, '#7c2d12', 900);
  box(x - 360, y - 260, 720, 260, 20, '#a16207');
  box(x - 310, y - 345, 620, 90, 20, '#e5e7eb');
  const n = Math.round(21 * full);
  for (let i = 0; i < n; i++) ell(x - 270 + (i % 7) * 90, y - 345 - Math.floor(i / 7) * 48, 50, 33, ['#d97706', '#b45309', '#f59e0b'][i % 3], (i % 3) * 0.3);
}
function room(night) {
  sky(night ? '#111c3a' : '#3b2f5c', night ? '#26345e' : '#6b5b95');
  box(690, 330, 280, 340, 24, '#0b1228'); ell(830, 450, 70, 70, '#fef3c7'); ell(862, 428, 62, 62, '#0b1228');
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(0, 1270, W, H - 1270);
}
function split(labelA, labelB, drawA, drawB, t, at) {
  [[0, labelA, drawA, at], [1, labelB, drawB, at + 2]].forEach(([i, lab, fn, a]) => {
    const k = easeInOutCubic(progress(t, a, a + 0.45)); if (k <= 0) return;
    const y = 250 + i * 520;
    ctx.save(); ctx.globalAlpha = k; ctx.translate((1 - k) * (i ? 120 : -120), 0);
    rr(ctx, 70, y, 940, 490, 40); ctx.save(); ctx.clip(); fn(y); ctx.restore();
    box(105, y + 30, 390, 76, 38, 'rgba(15,23,42,0.85)'); txt(lab, 300, y + 69, 38, '#fff', 800, 'center', 350);
    ctx.restore();
  });
}

const RATNA = { hijab: '#be123c', dress: '#fb7185' }, YUNI = { hijab: '#64748b', dress: '#cbd5e1' };
const IBU = { hijab: '#92400e', dress: '#d6a77a' };
const rect = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
function poly(pts, c) { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); }
// timbangan: emas = pahala (kiri), batu = dosa (kanan); p dan d 0..1
function timbangan(t, x, y, s, p, d, num = null) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const a = clamp((d - p) * 0.3, -0.3, 0.3) + Math.sin(t * 2) * 0.012;
  box(-150, -35, 300, 70, 30, '#854d0e'); box(-26, -560, 52, 540, 20, '#a16207');
  [-1, 1].forEach((side) => {
    const ex = Math.cos(a) * 370 * side, ey = -550 + Math.sin(a) * 370 * side, py = ey + 280;
    ctx.strokeStyle = '#d4af37'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(ex - 165, py); ctx.lineTo(ex, ey); ctx.lineTo(ex + 165, py); ctx.stroke();
    const n = Math.round((side < 0 ? p : d) * (side < 0 ? 28 : 10));
    for (let i = 0; i < n; i++) {
      if (side < 0) { const r = Math.floor(i / 7); ell(ex - 135 + (i % 7) * 45, py - 25 - r * 40, 34, 25, i % 3 ? '#facc15' : '#eab308'); }
      else { const r = Math.floor(i / 3); ell(ex - 95 + (i % 3) * 95, py - 42 - r * 67, 62, 46, i % 2 ? '#27272a' : '#3f3f46'); }
    }
    ctx.beginPath(); ctx.arc(ex, py - 10, 190, 0.08, Math.PI - 0.08); ctx.closePath(); ctx.fillStyle = '#d4af37'; ctx.fill();
    txt(side < 0 ? 'PAHALA' : 'DOSA', ex, py + 80, 50, '#422006', 900);
  });
  ctx.save(); ctx.translate(0, -550); ctx.rotate(a); box(-400, -20, 800, 40, 20, '#ca8a04'); ctx.restore();
  ell(0, -550, 58, 58, '#854d0e'); ell(0, -550, 28, 28, '#fde047');
  if (num !== null) { box(-285, -780, 570, 135, 66, 'rgba(15,23,42,0.88)'); txt(num, 0, -710, 88, num === '0' ? '#f87171' : '#fde047', 900, 'center', 510); }
  ctx.restore();
}
function floorTiles(y, a, b) {
  rect(0, y, W, H - y, a);
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if ((r + c) % 2) rect(c * 135, y + r * 85, 135, 85, b);
}
function win(x, y, w, h, out) {
  box(x - 18, y - 18, w + 36, h + 36, 18, '#78350f'); box(x, y, w, h, 8, out);
  rect(x + w / 2 - 7, y, 14, h, '#78350f'); rect(x, y + h / 2 - 7, w, 14, '#78350f');
}
function clock(x, y, hh, mm) {
  ell(x, y, 92, 92, '#78350f'); ell(x, y, 78, 78, '#fffbeb');
  ctx.strokeStyle = INK; ctx.lineCap = 'round';
  [[hh / 12, 42, 11], [mm / 60, 62, 7]].forEach(([f, l, w]) => { const r = f * Math.PI * 2 - Math.PI / 2; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(r) * l, y + Math.sin(r) * l); ctx.stroke(); });
}
function plant(x, y) {
  [-0.7, -0.25, 0.25, 0.7].forEach((r) => ell(x + Math.sin(r) * 120, y - 250 - Math.cos(r) * 90, 45, 145, '#15803d', r));
  poly([[x - 90, y - 180], [x + 90, y - 180], [x + 65, y], [x - 65, y]], '#c2410c');
}
function ruangTamu() {
  rect(0, 0, W, H, '#f5e6d3'); for (let x = 40; x < W; x += 120) rect(x, 0, 28, 1100, '#eedbc2');
  floorTiles(1100, '#e7e5e4', '#d6d3d1');
  win(70, 330, 270, 400, '#bae6fd');
  poly([[30, 290], [190, 290], [60, 800], [30, 800]], '#9f1239'); poly([[220, 290], [380, 290], [380, 800], [350, 800]], '#9f1239');
  box(430, 270, 330, 230, 16, '#d4af37'); box(452, 292, 286, 186, 10, '#064e3b'); txt('الله', 595, 385, 120, '#fde047', 700);
  clock(910, 370, 10, 10);
  box(230, 790, 690, 260, 70, '#7f1d1d'); box(190, 940, 770, 210, 55, '#991b1b');
  [390, 575, 760].forEach((x) => box(x - 85, 850, 170, 150, 45, '#b91c1c'));
  plant(1000, 1140);
}
function dapur() {
  rect(0, 0, W, H, '#fef3c7');
  for (let r = 0; r < 5; r++) for (let c = 0; c < 10; c++) box(c * 110 + 6, 640 + r * 90, 98, 78, 10, '#fde68a');
  box(40, 270, 430, 300, 18, '#b45309'); rect(250, 290, 10, 260, '#92400e'); ell(220, 420, 17, 17, '#fde047'); ell(290, 420, 17, 17, '#fde047');
  win(590, 300, 370, 260, '#bae6fd');
  box(0, 870, W, 310, 0, '#92400e'); box(0, 850, W, 55, 14, '#e5e7eb');
  box(110, 700, 230, 155, 35, '#475569'); box(85, 675, 280, 45, 22, '#334155');
  ell(880, 765, 115, 95, '#38bdf8'); poly([[960, 730], [1050, 660], [1050, 710], [975, 790]], '#38bdf8');
  floorTiles(1180, '#d6d3d1', '#a8a29e');
}
function kamar(sky1, hh = 4, mm = 45) {
  rect(0, 0, W, H, '#ddd6fe'); floorTiles(1160, '#c4b5a5', '#b3a292');
  win(690, 300, 300, 380, sky1);
  box(30, 610, 90, 620, 30, '#78350f'); box(60, 910, 610, 300, 40, '#f8fafc'); box(90, 830, 250, 150, 65, '#e0e7ff'); box(290, 960, 390, 260, 40, '#6366f1');
  clock(450, 390, hh, mm);
}
function house(x, y, s, wall, roof) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  box(-270, -390, 540, 390, 12, wall); poly([[-340, -370], [0, -650], [340, -370]], roof);
  box(-65, -230, 130, 230, 16, '#5b4632'); box(-220, -290, 110, 110, 12, '#bae6fd'); box(110, -290, 110, 110, 12, '#bae6fd');
  ctx.restore();
}
function desa(t, evening) {
  sky(evening ? '#f97316' : '#7dd3fc', evening ? '#fde68a' : '#e0f2fe');
  ell(830, 390, 130, 130, '#fef08a');
  poly([[-100, 800], [260, 260], [640, 800]], '#4d7c0f'); poly([[380, 800], [760, 330], [1200, 800]], '#3f6212');
  rect(0, 770, W, H, '#84cc16');
  for (let i = 0; i < 9; i++) { rect(0, 800 + i * 130, W, 16, '#65a30d'); for (let j = 0; j < 14; j++) ell(j * 82 + (i % 2) * 40 + Math.sin(t * 2 + j) * 7, 860 + i * 130, 10, 38, '#eab308'); }
  poly([[470, 790], [590, 790], [960, H], [110, H]], '#d6a77a');
  house(240, 900, 0.62, '#fef3c7', '#b45309');
  box(960, 420, 38, 530, 18, '#78350f'); [-2.3, -1.3, -0.3, 0.6].forEach((r) => ell(975 + Math.cos(r) * 150, 420 + Math.sin(r) * 110, 185, 45, '#166534', r));
}
function tas(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.arc(0, -210, 90, Math.PI, 0); ctx.strokeStyle = '#431407'; ctx.lineWidth = 26; ctx.stroke();
  box(-175, -220, 350, 260, 70, '#7c2d12'); box(-175, -120, 350, 40, 15, '#9a3412');
  ctx.restore();
}
function hadith(t, lines) {
  sky('#04261c', '#064e3b');
  for (let i = 0; i < 40; i++) ell((i * 263) % W, (i * 419) % 1300, 4, 4, `rgba(254,243,199,${0.25 + 0.25 * Math.sin(t * 1.5 + i)})`);
  rr(ctx, 70, 250, 940, 540, 60); ctx.fillStyle = 'rgba(2,20,15,0.6)'; ctx.fill(); ctx.strokeStyle = '#d4af37'; ctx.lineWidth = 5; ctx.stroke();
  lines.forEach(([at, s, size, c], i) => {
    const k = easeInOutCubic(progress(t, at, at + 0.6)); ctx.globalAlpha = k;
    txt(s, 540, 370 + i * 105 + (1 - k) * 28, size, c, 800, 'center', 870); ctx.globalAlpha = 1;
  });
  // orang dengan kantong uang kosong
  woman(t, 420, 1330, 0.6, IBU, { mood: 'sad' }); tas(770, 1270, 0.85);
  const k = progress(t, 49.3, 49.9); ctx.globalAlpha = k; txt('?', 780, 930 + Math.sin(t * 3) * 20, 220, '#fde047', 900); ctx.globalAlpha = 1;
}
function desert(t, a, b) {
  sky(a, b); ell(540, 500, 260, 260, 'rgba(254,243,199,0.22)');
  poly([[0, 1080], [270, 990], [540, 1040], [800, 970], [W, 1060], [W, H], [0, H]], '#4a3428');
}
function phone(x, y, s, draw) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  box(-270, -500, 540, 1000, 70, '#0f172a');
  ctx.save(); rr(ctx, -240, -450, 480, 900, 40); ctx.clip(); draw(); ctx.restore();
  ctx.restore();
}
function kursi(x, y) { box(x - 120, y - 480, 240, 300, 60, '#854d0e'); box(x - 140, y - 210, 280, 70, 25, '#a16207'); box(x - 110, y - 160, 40, 160, 15, '#713f12'); box(x + 70, y - 160, 40, 160, 15, '#713f12'); }
const tokoh = makeTokoh(ctx);
const OBING = 'obing', SUGENG = 'sugeng', BOS = 'bos', AYAH = 'ayah', REKAN = 'hijabHitam', REKAN2 = 'rekan';
const pria = (t, x, y, s, id, mood = 'smile', flip = 1) => tokoh(t, x, y, s, id, mood, flip);
const label = (t, at, s, y = 225, c = '#fde047') => { const k = easeInOutCubic(progress(t, at, at + 0.5)); if (k <= 0) return; ctx.globalAlpha = k; box(150, y - 55, 780, 110, 55, 'rgba(15,23,42,0.88)'); txt(s, 540, y + 2, 44, c, 800, 'center', 720); ctx.globalAlpha = 1; };
function lobi() {
  rect(0, 0, W, H, '#e2e8f0'); floorTiles(1150, '#cbd5e1', '#b6c2d1');
  box(250, 380, 580, 780, 20, '#475569'); box(280, 410, 250, 750, 10, '#bae6fd'); box(550, 410, 250, 750, 10, '#bae6fd');
  box(230, 300, 620, 75, 25, '#0f172a'); txt('PT MAJU TERUS', 540, 340, 52, '#fff', 900);
  plant(120, 1160); plant(970, 1160);
}
function lantaiPlain(y, a, b) { rect(0, y, W, H - y, a); for (let i = 0; i < 9; i++) rect(0, y + 70 + i * 62, W, 3, b); }
function pantry(t) {
  rect(0, 0, W, H, '#eef2f5'); rect(0, 700, W, 230, '#dbe4ea');
  for (let i = 1; i < 8; i++) rect(i * 135, 700, 3, 230, '#c3cfd8');
  lantaiPlain(1190, '#cdb99c', '#c0ab8c'); rect(0, 1165, W, 28, '#a8957a');
  [[40, 320], [720, 320]].forEach(([x, w]) => { box(x, 280, w, 270, 14, '#ffffff'); box(x + w / 2 - 3, 280, 6, 270, 2, '#d1d5db'); box(x + w / 2 - 22, 470, 12, 55, 6, '#94a3b8'); box(x + w / 2 + 10, 470, 12, 55, 6, '#94a3b8'); });
  clock(540, 400, 16, 4);
  box(410, 520, 260, 110, 14, '#fde68a'); txt('PANTRY', 540, 560, 40, '#7c2d12', 900); txt('jaga kebersihan ya 🙏', 540, 603, 26, '#92400e', 700, 'center', 240);
  box(0, 925, W, 38, 0, '#e5e7eb'); box(0, 963, W, 240, 0, '#94a3b8');
  [0, 1, 2, 3].forEach((i) => { rect(i * 270 + 6, 975, 4, 215, '#7c8ba1'); box(i * 270 + 190, 985, 12, 60, 6, '#e2e8f0'); });
  box(70, 790, 280, 135, 16, '#374151'); box(95, 810, 170, 95, 8, '#0f172a'); ell(305, 830, 14, 14, '#ef4444'); ell(305, 870, 14, 14, '#9ca3af');
  box(430, 740, 220, 185, 18, '#1f2937'); box(460, 770, 160, 60, 10, '#0f172a'); box(490, 840, 100, 85, 8, '#cbd5e1'); ell(540, 800, 16, 16, '#22c55e');
  box(760, 930, 260, 20, 8, '#cbd5e1'); box(770, 945, 240, 12, 6, '#64748b'); box(870, 830, 16, 100, 8, '#94a3b8'); box(840, 820, 90, 18, 9, '#94a3b8');
}
function meja2(y, c = '#78350f') { box(70, y, 940, 70, 25, c); box(130, y + 50, 50, 230, 15, c); box(900, y + 50, 50, 230, 15, c); }
function warkop() {
  sky('#7dd3fc', '#e0f2fe'); rect(0, 1100, W, H, '#a8a29e');
  box(30, 300, 1020, 810, 20, '#d6a77a');
  for (let i = 0; i < 9; i++) box(i * 120, 240, 120, 150, 35, i % 2 ? '#fff7ed' : '#15803d');
  box(290, 420, 500, 100, 25, '#7c2d12'); txt('WARKOP', 540, 473, 60, '#fde68a', 900);
}
function ranjang(t, night) {
  rect(0, 0, W, H, night ? '#1e293b' : '#fde68a'); lantaiPlain(1160, night ? '#334155' : '#d9c7a8', night ? '#2d3a4e' : '#ccb894'); rect(0, 1140, W, 26, night ? '#26324a' : '#b9a583');
  win(60, 320, 270, 340, night ? '#0b1228' : '#fb923c');
  box(1015, 760, 65, 680, 20, '#78350f');
  ell(905, 1090, 150, 130, night ? '#c7d2fe' : '#eef2ff');
  tokoh(t, 870, 1400, 0.72, AYAH, night ? 'sleep' : 'flat');
  box(600, 1215, 430, 150, 50, '#0f766e'); rect(640, 1250, 360, 8, '#14b8a6'); rect(640, 1290, 360, 8, '#14b8a6');
  box(585, 1345, 480, 100, 18, '#92400e'); box(605, 1425, 36, 40, 8, '#78350f'); box(1005, 1425, 36, 40, 8, '#78350f');
}
const OM = 'omar', AF = 'afkar', NA = 'nala';
const ellO = (x, y, rx, ry, c) => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = '#2a1f1c'; ctx.lineWidth = 6; ctx.stroke(); };
function tears(t, x, y, s) { [-1, 1].forEach((d, i) => { const u = (t * 0.7 + i * 0.5) % 1; ctx.globalAlpha = 1 - u; ell(x + d * 48 * s, y - 470 * s + u * 150 * s, 11 * s, 18 * s, '#60a5fa'); ctx.globalAlpha = 1; }); }
function bump(x, y, s) { ellO(x + 12 * s, y - 120 * s, 120 * s, 88 * s, '#e8c9a5'); ctx.strokeStyle = '#c9a77e'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x + 12 * s, y - 120 * s, 60 * s, 0.3, 1.9); ctx.stroke(); ellO(x - 85 * s, y - 135 * s, 30 * s, 26 * s, '#fbcfb0'); ellO(x + 110 * s, y - 70 * s, 30 * s, 26 * s, '#fbcfb0'); }
function sil(x, y, s, c) { ell(x, y - 150 * s, 95 * s, 150 * s, c); ell(x, y - 380 * s, 70 * s, 72 * s, c); }
function helm(x, y, s, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.beginPath(); ctx.arc(0, 0, 90, Math.PI, 0); ctx.closePath(); ctx.fillStyle = '#1d4ed8'; ctx.fill(); ctx.strokeStyle = '#2a1f1c'; ctx.lineWidth = 7; ctx.stroke(); box(-92, -2, 184, 40, 14, '#1e3a8a'); box(10, -52, 82, 40, 12, '#bae6fd'); ctx.restore(); }
function smoke(t, x, y) { for (let i = 0; i < 5; i++) { const u = (t * 0.5 + i * 0.2) % 1; ctx.globalAlpha = (1 - u) * 0.7; ell(x + Math.sin(t * 2 + i) * 25 + u * 30, y - u * 320, 30 + u * 60, 30 + u * 60, '#9ca3af'); ctx.globalAlpha = 1; } }
function jalan(t, far = true, pos = 0) {
  sky('#fdba74', '#fff7ed'); ell(880, 470, 120, 120, '#fef08a');
  [[20, 500], [210, 420], [380, 560], [560, 380], [760, 520], [930, 450]].forEach(([x, h], i) => { box(x, 1050 - h, 170, h, 0, i % 2 ? '#94a3b8' : '#a5b4c8'); for (let r = 0; r < h / 90 - 1; r++) for (let c = 0; c < 2; c++) box(x + 25 + c * 70, 1050 - h + 30 + r * 90, 45, 50, 6, (r + c + i) % 3 ? '#e0f2fe' : '#fde68a'); });
  rect(0, 1040, W, 40, '#9ca3af'); rect(0, 1080, W, H - 1080, '#4b5563');
  for (let i = 0; i < 7; i++) rect((((i * 200 + 30 - pos) % 1400) + 1400) % 1400 - 150, 1330, 110, 14, '#f1f5f9');
  if (far) { mobil(120, 1220, 0.42, '#16a34a'); mobil(560, 1220, 0.42, '#f59e0b'); motor(930, 1215, 0.5, '#0ea5e9'); }
}
function roda(x, y, r, rot) {
  ell(x, y, r, r, '#111827'); ell(x, y, r * 0.62, r * 0.62, '#e5e7eb'); ell(x, y, r * 0.5, r * 0.5, '#374151');
  ctx.strokeStyle = '#e5e7eb'; ctx.lineWidth = 5; for (let i = 0; i < 6; i++) { const a = rot + i * Math.PI / 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55); ctx.stroke(); }
  ell(x, y, r * 0.14, r * 0.14, '#9ca3af');
}
function motorB(t, x, Y, sk, c, pos = 0, rev = 0) {
  const vib = Math.sin(t * 38) * (1 + rev * 2.5); const y = Y + vib * sk;
  ctx.save(); ctx.translate(x, y); ctx.scale(sk, sk);
  const rot = pos / (75 * sk);
  roda(-130, -75, 75, rot); roda(130, -75, 75, rot);
  ctx.strokeStyle = '#334155'; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(130, -75); ctx.lineTo(95, -270); ctx.stroke();
  box(-215, -125, 100, 28, 14, '#94a3b8');
  box(-175, -245, 330, 110, 45, c); box(-120, -285, 200, 50, 22, '#111827');
  box(90, -300, 90, 24, 12, '#334155'); ell(172, -215, 24, 24, '#fef08a');
  ctx.restore();
}
function helmOn(x, y, s) { helm(x, y, s * 1.7, 0); }
function naik(t, x, Y, sk, c, s, id, mood, pos = 0, rev = 0, hel = true) {
  const bob = Math.sin(t * 16) * 4 * Math.min(1, rev + (pos > 0 ? 1 : 0));
  motorB(t, x, Y, sk, c, pos, rev);
  const tx = x - 40 * sk, ty = Y - 225 * sk + bob;
  tokoh(t, tx, ty, s, id, mood);
  // lengan ke setang
  const gx = x + 135 * sk, gy = Y - 288 * sk;
  [[-150, '#2a1f1c', 52], [-150, '#373130', 40]].forEach(([dx, col, w]) => { ctx.strokeStyle = col; ctx.lineWidth = w * s; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(tx + dx * s, ty - 310 * s); ctx.quadraticCurveTo(tx + 20 * s, ty - 150 * s, gx, gy); ctx.stroke(); });
  [[150, 0]].forEach(([dx]) => { ctx.strokeStyle = '#2a1f1c'; ctx.lineWidth = 52 * s; ctx.beginPath(); ctx.moveTo(tx + dx * s, ty - 310 * s); ctx.quadraticCurveTo(tx + 90 * s, ty - 160 * s, gx + 10 * s, gy + 6 * s); ctx.stroke(); ctx.strokeStyle = '#373130'; ctx.lineWidth = 40 * s; ctx.stroke(); });
  ellO(gx, gy, 24 * s, 22 * s, '#fbcfb0'); ellO(gx + 14 * s, gy + 6 * s, 22 * s, 20 * s, '#fbcfb0');
  box(x + 80 * sk, Y - 300 * sk, 110 * sk, 24 * sk, 12 * sk, '#334155');
  if (hel) helmOn(tx, ty - 590 * s, s);
}
function dim(a, c = '30,41,59') { ctx.fillStyle = `rgba(${c},${a})`; ctx.fillRect(0, 0, W, H); }
function vignette(a) { const g = ctx.createRadialGradient(540, 960, 300, 540, 960, 1200); g.addColorStop(0, 'rgba(220,38,38,0)'); g.addColorStop(1, `rgba(220,38,38,${a})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
const HAD = (lines, foot) => (t) => {
  sky('#04261c', '#064e3b');
  for (let i = 0; i < 40; i++) ell((i * 263) % W, (i * 419) % 1300, 4, 4, `rgba(254,243,199,${0.25 + 0.25 * Math.sin(t * 1.5 + i)})`);
  rr(ctx, 60, 240, 960, 820, 60); ctx.fillStyle = 'rgba(2,20,15,0.6)'; ctx.fill(); ctx.strokeStyle = '#d4af37'; ctx.lineWidth = 5; ctx.stroke();
  lines.forEach(([at, s, size, c, y], i) => { const k = easeInOutCubic(progress(t, at, at + 0.6)); ctx.globalAlpha = k; txt(s, 540, y + (1 - k) * 28, size, c, 800, 'center', 880); ctx.globalAlpha = 1; });
  foot.forEach(([at, s, y]) => { const k = progress(t, at, at + 0.6); ctx.globalAlpha = k; txt(s, 540, y, 30, '#d4af37', 700); ctx.globalAlpha = 1; });
};

const SCENES = [
  [0, (t) => { // kamar Omar
    rect(0, 0, W, H, '#ddd6fe'); lantaiPlain(1160, '#cdb99c', '#c0ab8c'); rect(0, 1140, W, 24, '#a8957a'); win(690, 300, 300, 380, '#fcd34d');
    box(30, 610, 90, 620, 30, '#78350f'); box(60, 910, 610, 300, 40, '#f8fafc'); box(90, 830, 250, 150, 65, '#e0e7ff'); box(290, 960, 390, 260, 40, '#6366f1'); clock(450, 390, 7, 45);
    box(120, 760, 190, 110, 20, '#1f2937'); txt('⏰', 215, 815, 80, '#fff'); txt('❌', 270, 770, 50, '#fff');
    tokoh(t, 830 + Math.sin(t * 32) * 4, 1420, 0.85, OM, 'panik');
    bubble(t, 1.0, 'Hah?! Jam 7.45?!', 800, 430, 520, '#fff'); bubble(t, 2.9, 'Hari ini rapat penting!', 800, 600, 640, '#fecaca', '#7f1d1d');
    label(t, 0.6, 'Alarm tidak bunyi', 235, '#fde047');
  }],
  [4.65, (t) => { // macet
    { const u = Math.max(0, t - 4.65), pos = u < 3 ? 1400 * (u - u * u / 6) : 2100 + 70 * (u - 3), v = u < 3 ? 1400 * (1 - u / 3) + 70 : 70;
      jalan(t, true, pos);
      if (v > 400) for (let i = 0; i < 6; i++) { const yy = 1150 + i * 60; ctx.globalAlpha = Math.min(0.7, v / 1400); rect((((i * 330 - pos * 1.6) % 1500) + 1500) % 1500 - 250, yy, 240, 7, '#fff'); ctx.globalAlpha = 1; }
      naik(t, 420, 1440, 1.0, '#2563eb', 0.6, OM, v > 400 ? 'panik' : 'flat', pos, 0.2); }
    bubble(t, 6.2, 'Duh, macet banget!', 560, 560, 620, '#fff');
    txt('🚗💨', 760, 1000, 90, '#fff');
    label(t, 5.0, '07.52  Jalan raya, macet total', 235, '#fde047');
  }],
  [9.15, (t) => { // motor mogok
    jalan(t, false);
    naik(t, 300, 1440, 0.9, '#2563eb', 0.5, OM, 'flat', 0, 0.2);
    sil(740, 1260, 0.55, '#1f2937'); sil(840, 1260, 0.55, '#374151'); motorB(t, 760, 1440, 0.9, '#dc2626', 0, 0.3);
    smoke(t, 700, 1250);
    const k = progress(t, 10.2, 10.8); ctx.globalAlpha = k; txt('MOGOK', 760, 780 + Math.sin(t * 6) * 8, 110, '#fde047', 900); ctx.globalAlpha = 1;
    label(t, 9.6, 'Satu motor mogok di depan', 235, '#f87171');
  }],
  [13.65, (t) => { // klakson, muka memerah
    jalan(t, false);
    const red = progress(t, 13.9, 18); 
    naik(t, 520, 1470, 1.2, '#2563eb', 0.78, OM, t > 16.3 ? 'marah' : 'kesal', 0, 0.5);
    ctx.globalAlpha = red * 0.5; ell(472, 1224 - 0.78 * 450, 100, 70, '#ef4444'); ctx.globalAlpha = 1;
    [14, 15.2, 16.4, 17.4].forEach((a, i) => { const u = progress(t, a, a + 0.5); if (u > 0 && u < 1) { ctx.globalAlpha = 1 - u; txt('TIIIN!', 760 - i * 20, 820 - i * 50 - u * 40, 100 + u * 40, '#fde047', 900); ctx.globalAlpha = 1; } });
    for (let i = 0; i < 4; i++) { const u = (t * 0.8 + i * 0.25) % 1; if (t > 15) { ctx.globalAlpha = (1 - u) * red; ell(250 + i * 50, 800 - u * 160, 24, 24, '#fff'); ctx.globalAlpha = 1; } }
    vignette(0.55 * red);
  }],
  [18.15, (t) => { // marah
    jalan(t, false); dim(0.0); vignette(0.45);
    motorB(t, 840, 1490, 0.9, '#dc2626'); sil(820, 1270, 0.5, '#1f2937'); sil(910, 1270, 0.5, '#374151');
    const sh = t < 23 ? Math.sin(t * 40) * 4 : 0;
    tokoh(t, 330 + sh, 1490, 0.95, OM, 'marah');
    const q = progress(t, 21.0, 22.0);
    if (t > 20.5 && q < 1) helm(lerp(380, 640, q), 900 + Math.sin(q * Math.PI) * -380 + q * 520, 1.6, q * 9);
    if (q >= 1) helm(640, 1425, 1.6, 0.25);
    const bx = (t < 20 ? Math.sin(t * 50) * 4 : 0);
    bubble(t, 18.4, 'WOY! MINGGIR!', 540 + bx, 250, 780, '#dc2626', '#fff'); bubble(t, 20.2, 'Kalau mogok jangan di tengah jalan!', 540, 420, 960, '#fff', '#991b1b');
  }],
  [23.15, (t) => { // twist
    jalan(t, false); dim(0.4);
    motorB(t, 560, 1500, 0.95, '#dc2626');
    tokoh(t, 160, 1490, 0.5, OM, 'flat');
    tokoh(t, 560, 1490, 0.82, AF, 'sad'); tokoh(t, 900, 1490, 0.82, NA, 'sad'); bump(900, 1490, 0.82); tears(t, 900, 1490, 0.82);
    helm(345, 1440, 0.85, 0.2);
    bubble(t, 23.8, 'Maaf, Mas...', 560, 250, 440, '#fff');
    bubble(t, 29.6, 'Istri saya mau melahirkan,', 540, 250, 820, '#fff'); bubble(t, 31.6, 'motornya mati di sini.', 540, 400, 700, '#fff');
  }],
  [34.15, (t) => { // hening
    jalan(t, false); dim(0.5, '15,23,42');
    motorB(t, 850, 1500, 0.8, '#475569'); 
    tokoh(t, 540, 1490, 0.88, OM, 'flat');
    helm(230, 1430, 1.5, 0.3);
    bubble(t, 35.0, '...', 540, 300, 260, '#fff'); 
    const k = progress(t, 34.5, 35.5); ctx.globalAlpha = k; txt('Hening.', 540, 640, 90, '#e2e8f0', 900); ctx.globalAlpha = 1;
  }],
  [38.65, (t) => { // Omar menolong
    jalan(t, false);
    motorB(t, 850, 1480, 0.8, '#dc2626');
    tokoh(t, 880, 1490, 0.7, AF, 'happy', -1);
    motorB(t, 330, 1440, 1.0, '#2563eb', 0, 0.4); tokoh(t, 520, 1235, 0.5, NA, 'sad'); tokoh(t, 290, 1235, 0.55, OM, 'talk'); motorB(t, 330, 1440, 1.0, '#2563eb', 0, 0.4);
    if (t > 40.3) helmOn(290, 1235 - 0.55 * 590, 0.55);
    else helm(660, 1485, 0.95, 0.3);
    bubble(t, 41.2, 'Naik, Mas. Saya antar.', 440, 290, 720, '#bbf7d0', '#14532d');
  }],
  [44.15, (t) => { // klinik
    rect(0, 0, W, H, '#e6f4ef'); rect(0, 1180, W, H - 1180, '#cbd5e1'); for (let i = 0; i < 8; i++) rect(i * 140 + 10, 1180, 4, H - 1180, '#b6c2d1'); rect(0, 1170, W, 20, '#94a3b8');
    box(130, 280, 820, 120, 40, '#0f766e'); txt('KLINIK BIDAN', 540, 342, 72, '#fff', 900); txt('✚', 200, 342, 64, '#fff');
    clock(200, 500, 9, 10); txt('09.10', 200, 620, 44, '#0f172a', 900);
    box(650, 480, 340, 700, 16, '#94a3b8'); box(670, 500, 300, 680, 8, '#f8fafc'); box(690, 540, 260, 70, 12, '#fecaca'); txt('RUANG BERSALIN', 820, 575, 26, '#7f1d1d', 900, 'center', 240);
    const bl = Math.sin(t * 5) > 0 ? '#ef4444' : '#7f1d1d'; ell(820, 450, 22, 22, bl);
    tokoh(t, 260, 1330, 0.66, OM, t > 50 ? 'smile' : 'flat');
    box(60, 1255, 440, 70, 18, '#92400e'); box(80, 1315, 24, 80, 8, '#78350f'); box(440, 1315, 24, 80, 8, '#78350f');
    const px = 800 + Math.sin(t * 1.3) * 25; tokoh(t, px, 1500, 0.72, AF, t > 52 ? 'happy' : 'sad');
    const k = easeInOutCubic(progress(t, 49.4, 50.0)); if (k > 0) { ctx.save(); ctx.translate(345, 765); ctx.scale(k, k); box(-230, -90, 460, 180, 30, '#0f172a'); txt('📞 12 panggilan', 0, -28, 44, '#fff', 800, 'center', 420); txt('tak terjawab', 0, 28, 44, '#f87171', 800, 'center', 420); ctx.restore(); }
    bubble(t, 52.4, 'Oeeekk! Oeeekk!', 760, 300, 640, '#fde68a', '#78350f'); txt('👶', 840, 1010, 130 * progress(t, 52.4, 52.9), '#fff');
  }],
  [54.15, HAD([[54.5, 'Seorang laki-laki meminta wasiat', 44, '#fff', 340], [59.4, '"Janganlah engkau marah!"', 62, '#fde047', 470], [63.6, 'Diulang berkali-kali.', 44, '#fff', 610], [64.8, 'Jawabannya tetap sama.', 44, '#fff', 675], [68.0, '"Orang kuat bukanlah yang', 48, '#bbf7d0', 790], [69.4, 'pandai bergulat, tetapi yang mampu', 48, '#bbf7d0', 850], [71.4, 'menguasai dirinya ketika marah."', 48, '#fde047', 910]], [[60.2, 'HR. Bukhari no. 6116', 540 + 0], [72.6, 'HR. Bukhari 6114 dan Muslim 2609', 1000]])],
  [74.15, (t) => { // kantor
    rect(0, 0, W, 1180, '#e7e5e4'); rect(0, 1180, W, H - 1180, '#64748b'); rect(0, 1170, W, 20, '#475569');
    box(80, 300, 520, 330, 14, '#94a3b8'); box(95, 315, 490, 300, 8, '#fff'); txt('RAPAT TIM', 340, 380, 52, '#111827', 900);
    [0, 1, 2].forEach((i) => rect(130, 440 + i * 50, 100 + i * 120, 14, '#7aa5c8'));
    tokoh(t, 760, 1230, 0.68, BOS, 'flat'); tokoh(t, 360, 1230, 0.6, REKAN2, 'flat', -1);
    box(120, 1120, 880, 80, 25, '#7c5a3a'); box(160, 1190, 40, 200, 10, '#5b3a29'); box(920, 1190, 40, 200, 10, '#5b3a29');
    const x = lerp(-120, 250, easeInOutCubic(progress(t, 74.4, 76.4)));
    tokoh(t, x, 1500, 0.8, OM, 'smile');
    bubble(t, 76.6, 'Omar, kamu terlambat.', 700, 250, 720, '#fff'); bubble(t, 77.8, 'Maaf, Pak.', 300, 760, 400, '#bbf7d0', '#14532d');
  }],
  [79.15, (t) => { // kartu ucapan
    rect(0, 0, W, H, '#fef3c7'); rect(0, 1150, W, H - 1150, '#a16207');
    const k = easeInOutCubic(progress(t, 79.6, 80.5));
    ctx.save(); ctx.translate(540, 620 + (1 - k) * 200); ctx.rotate(-0.05); ctx.globalAlpha = k;
    box(-330, -250, 660, 500, 24, '#fffbeb'); ctx.strokeStyle = '#d4af37'; ctx.lineWidth = 8; rr(ctx, -310, -230, 620, 460, 16); ctx.stroke();
    box(-280, -190, 230, 260, 16, '#fecdd3'); txt('👶', -165, -60, 140, '#fff');
    txt('Terima kasih,', 100, -120, 46, '#7c2d12', 800, 'center', 300); txt('Mas Omar 🙏', 100, -60, 46, '#7c2d12', 800, 'center', 300);
    txt('Bayi kami lahir', 100, 20, 36, '#92400e', 700, 'center', 300); txt('dengan selamat', 100, 62, 36, '#92400e', 700, 'center', 300);
    txt('- Afkar & Nala', 0, 180, 36, '#92400e', 700);
    ctx.restore();
    tokoh(t, 760, 1370, 0.62, OM, 'happy');
    box(90, 1270, 900, 70, 25, '#78350f'); box(150, 1330, 50, 200, 14, '#5b3a29'); box(880, 1330, 50, 200, 14, '#5b3a29');
    txt('🌷', 200, 1215, 110, '#fff');
  }],
  [84.15, (t) => { // penutup
    sky('#1e293b', '#0f766e');
    for (let i = 0; i < 40; i++) ell((i * 263) % W, (i * 419) % 1300, 4, 4, `rgba(254,243,199,${0.25 + 0.25 * Math.sin(t * 1.5 + i)})`);
    const line = (at, s, y, c, size = 58) => { const q = easeInOutCubic(progress(t, at, at + 0.7)); ctx.globalAlpha = q; txt(s, 540, y + (1 - q) * 25, size, c, 900, 'center', 960); ctx.globalAlpha = 1; };
    line(84.5, 'Marahmu cuma lima menit.', 430, '#fff'); line(86.8, 'Tapi tangis orang lain', 540, '#fde047'); line(88.2, 'bisa membekas sepanjang hari.', 620, '#fde047');
    tokoh(t, 230, 1440, 0.5, OM, 'smile'); tokoh(t, 540, 1440, 0.5, AF, 'happy'); tokoh(t, 850, 1440, 0.5, NA, 'happy');
    txt('👶', 700, 1280, 110, '#fff');
  }],
];

function motor(x, y, sk, c) {
  ctx.save(); ctx.translate(x, y); ctx.scale(sk, sk);
  [-130, 130].forEach((d) => { ell(d, -70, 70, 70, '#111827'); ell(d, -70, 34, 34, '#d1d5db'); });
  box(-150, -230, 210, 90, 40, c); box(-190, -190, 120, 40, 15, c); box(40, -290, 30, 130, 12, '#334155'); box(10, -310, 120, 26, 12, '#334155'); ell(150, -190, 26, 26, '#fef08a');
  box(-110, -265, 170, 40, 18, '#111827');
  ctx.restore();
}
function mobil(x, y, sk, c) {
  ctx.save(); ctx.translate(x, y); ctx.scale(sk, sk);
  box(-330, -240, 660, 170, 50, c); box(-190, -390, 400, 190, 60, c); box(-150, -365, 150, 140, 25, '#bae6fd'); box(20, -365, 150, 140, 25, '#bae6fd');
  [-190, 190].forEach((d) => { ell(d, -70, 70, 70, '#111827'); ell(d, -70, 32, 32, '#d1d5db'); }); ell(310, -170, 20, 28, '#fef08a');
  ctx.restore();
}
const wm = new Image(); wm.src = '/assets/images/watermark-light.png';
function render(t) {
  let i = 0; while (i < SCENES.length - 1 && t >= SCENES[i + 1][0]) i++;
  SCENES[i][1](t);
  const cut = i ? 1 - progress(t, SCENES[i][0], SCENES[i][0] + 0.35) : 1 - progress(t, 0, 0.3);
  if (cut > 0) { ctx.fillStyle = `rgba(3,7,18,${cut})`; ctx.fillRect(0, 0, W, H); }
  box(34, 74, 70 * (wm.naturalWidth / (wm.naturalHeight || 1)) + 32, 102, 30, 'rgba(15,23,42,0.6)');
  if (wm.complete && wm.naturalWidth) ctx.drawImage(wm, 50, 90, 70 * (wm.naturalWidth / wm.naturalHeight), 70);
  drawSubtitles(ctx, SUBS, t, W, H, { y: H * 0.79, fontSize: 46, lineHeight: 58 });
}

// ---------------- audio: voiceover + efek suara ----------------
const vo = new Audio('/assets/audio/jangan-marah.mp3');
let hasVo = false, actx = null, bus, dest;
vo.addEventListener('canplaythrough', () => { hasVo = true; $('statusBox').textContent = 'Siap! Voiceover terpasang.'; }, { once: true });
function initAudio() {
  if (actx) { actx.resume(); return; }
  actx = new AudioContext(); dest = actx.createMediaStreamDestination();
  bus = actx.createGain(); bus.gain.value = 0.45; bus.connect(actx.destination); bus.connect(dest);
  const src = actx.createMediaElementSource(vo); src.connect(actx.destination); src.connect(dest);
}
function tone(freq, dur, vol, to = freq) {
  const o = actx.createOscillator(), g = actx.createGain(), at = actx.currentTime;
  o.frequency.setValueAtTime(freq, at); o.frequency.exponentialRampToValueAtTime(to, at + dur);
  g.gain.setValueAtTime(0.001, at); g.gain.exponentialRampToValueAtTime(vol, at + Math.min(0.08, dur / 4)); g.gain.exponentialRampToValueAtTime(0.001, at + dur);
  o.connect(g).connect(bus); o.start(at); o.stop(at + dur);
}
const pop = () => tone(700, 0.2, 0.15, 1000);
const soft = () => { tone(392, 2.2, 0.07); tone(523, 2.2, 0.05); };
const low = () => { tone(98, 2.5, 0.3, 65); };
const ding = () => { tone(880, 0.9, 0.12); tone(1320, 1.2, 0.08); };
const honk = () => { tone(380, 0.25, 0.16); setTimeout(() => tone(380, 0.25, 0.16), 330); };
const EVENTS = [[0.3, low], [1.0, pop], [9.8, low], [14, honk], [15.2, honk], [16.4, honk], [17.4, honk], [18.6, low], [21.6, pop], [23.6, soft], [34.4, soft], [41.2, pop], [44.6, pop], [49.5, pop], [52.5, ding],
  [59.5, ding], [63.5, ding], [68, ding], [76.6, pop], [79.7, ding], [84.5, soft]];

// ---------------- loop & kontrol ----------------
const params = new URLSearchParams(location.search);
let time = Number(params.get('t')) || 0, prev = time, playing = !params.has('t'), last = performance.now(), recorder = null, prog = null;
const playVo = () => { if (hasVo && time < vo.duration) { vo.currentTime = time; vo.play().catch(() => {}); } };
function seek(t) { time = prev = t; if (playing) playVo(); else vo.pause(); }
function loop(now) {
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
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
$('playBtn').onclick = () => { initAudio(); playing = !playing; $('playBtn').textContent = playing ? 'Pause' : 'Play'; seek(time); };
$('restartBtn').onclick = () => { initAudio(); playing = true; $('playBtn').textContent = 'Pause'; seek(0); prev = -1; };
$('scrubber').oninput = (e) => seek(Number(e.target.value));
$('recordBtn').onclick = () => {
  if (recorder) return;
  initAudio(); playing = true; seek(0); prev = -1;
  const stream = new MediaStream([...canvas.captureStream(30).getVideoTracks(), ...dest.stream.getAudioTracks()]);
  const mime = recMime(true), name = 'jangan-marah.' + REC_EXT, chunks = [];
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

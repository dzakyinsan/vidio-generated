import { makeTokoh } from '/src/engine/characters2d.js';
import { drawSubtitles } from '/src/engine/subtitle.js';
import { drawRoundedRect as rr } from '/src/engine/shapes.js';
import { clamp, easeInOutCubic, lerp, progress } from '/src/engine/math.js';
import { startRecordProgress, recMime, REC_EXT } from '/src/engine/recordProgress.js';
import { GHIBAH_SUBTITLES as SUBS } from '/src/scenes/ghibahSubtitles.js';

const $ = (id) => document.getElementById(id);
const W = 1080, H = 1920, DURATION = 88.4;   // panjang video mengikuti voiceover; adegan dirancang 0-101 detik
// Peta [waktu audio, waktu adegan]; agar tiap kalimat adegan jatuh tepat saat diucapkan.
const WARP = [[0,0],[0.1,0.3],[4.88,5],[5.72,5.3],[8.62,9],[9.18,9.3],[11.52,13],[12.12,13.3],[14.96,16.672727272727272],[16.52,18.6],[17.06,18.9],[19.18,21.35],[20.8,23.8],[21.34,24.1],[24.36,28],[24.9,28.3],[26.36,30.227272727272727],[27.86,31.672727272727272],[29.44,33.6],[30.18,33.9],[32.94,38],[33.4,38.3],[34.8,40.06666666666666],[35.86,41.391666666666666],[37.9,43.6],[38.24,43.9],[39.6,44.86363636363636],[41.62,47.27272727272727],[43.06,49.2],[43.7,49.5],[44.62,50.483333333333334],[45.9,51.46666666666667],[46.52,51.958333333333336],[48.88,55.4],[49.44,55.7],[51.38,59.4],[52.04,59.7],[53.54,61.481818181818184],[56.4,64.6],[56.92,64.9],[60.4,69.2],[60.94,69.5],[62.16,70.22857142857143],[65.12,73.14285714285714],[66.74,74.6],[67.14,74.9],[68.26,76.65714285714286],[70.08,79],[70.76,79.3],[73.24,81.46923076923076],[73.98,82.1923076923077],[75.5,84],[76,84.3],[77.64,86.4375],[79.16,90],[79.7,90.3],[81.66,92.65],[83.22,95],[83.62,95.3],[85.28,97.52727272727273],[87.72,100.2],[88.4,101]];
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
const SCENES = [
  [0, (t) => { // lobi: Sugeng keluar bawa kardus
    lobi();
    const k = easeInOutCubic(progress(t, 0.3, 4.6)), x = lerp(640, 440, k), s = lerp(0.58, 0.85, k), y = lerp(1190, 1390, k);
    pria(t, x, y, s, SUGENG, 'sad');
    ctx.save(); ctx.translate(x, y - 105 * s); ctx.scale(s, s);
    txt('🪴', -80, -170, 190, '#fff'); txt('📁', 100, -150, 170, '#fff');
    box(-220, -130, 440, 270, 25, '#c08457'); box(-220, -130, 440, 50, 20, '#a16207'); ctx.restore();
    label(t, 1.0, 'Kontrak tidak diperpanjang', 235, '#f87171');
  }],
  [5.15, (t) => { // pantry: Obing berbisik
    pantry(t);
    pria(t, 290, 1350, 0.78, OBING, 'sly'); pria(t, 800, 1350, 0.78, REKAN, t > 10.8 ? 'flat' : 'smile', -1);
    label(t, 5.4, '2 bulan sebelumnya', 205);
    bubble(t, 9.4, 'Sugeng tuh tiap jam empat udah ngilang.', 540, 690, 960);
  }],
  [13.15, (t) => { // warkop
    warkop();
    pria(t, 210, 1210, 0.6, REKAN, 'talk'); pria(t, 540, 1210, 0.6, REKAN2, 'sly'); pria(t, 870, 1210, 0.6, OBING, 'sly', -1);
    meja2(1160); txt('☕', 250, 1110, 110, '#fff'); txt('🍜', 540, 1110, 120, '#fff'); txt('☕', 830, 1110, 110, '#fff');
    bubble(t, 15.8, 'Sugeng makan gaji buta.', 540, 640, 900, '#dc2626', '#fff');
  }],
  [18.75, (t) => { // grup WA
    sky('#134e4a', '#042f2e');
    phone(540, 800, 1.3, () => {
      rect(-260, -460, 520, 920, '#efeae2'); rect(-260, -460, 520, 120, '#075e54');
      txt('tanpa bos 🤫', 0, -398, 42, '#fff', 800);
      [[19.4, 'Agus', 'Enak ya, kerja setengah hari.'], [20.6, 'Dodi', 'wkwkwk parah'], [21.6, 'Beni', 'gaji full loh 😂'], [22.5, 'Obing', '🤣🤣🤣']].forEach(([at, n, m], i) => {
        const k = easeInOutCubic(progress(t, at, at + 0.35)); if (k <= 0) return;
        ctx.globalAlpha = k; const y = -290 + i * 165 + (1 - k) * 40;
        box(-220, y, 440, 135, 28, '#fff'); txt(n, -192, y + 40, 28, '#ea580c', 800, 'left'); txt(m, -192, y + 93, 29, '#111827', 600, 'left', 390);
        ctx.globalAlpha = 1;
      });
    });
  }],
  [23.95, (t) => { // ruang bos
    rect(0, 0, W, 1150, '#e7e5e4'); rect(0, 850, W, 300, '#a16207'); rect(0, 850, W, 14, '#78350f');
    for (let i = 1; i < 7; i++) rect(i * 155, 864, 6, 286, '#92580a');
    rect(0, 1150, W, H - 1150, '#475569'); rect(0, 1150, W, 30, '#334155');
    box(55, 290, 400, 430, 12, '#78350f'); box(75, 310, 360, 390, 6, '#bae6fd');
    [[110, 320, 50, 260], [170, 320, 80, 360], [265, 320, 60, 220], [335, 320, 70, 300]].forEach(([x, y, w, h]) => rect(x, y + 390 - h - 20, w, h, '#7aa5c8'));
    for (let i = 0; i < 8; i++) rect(75, 310 + i * 50, 360, 8, 'rgba(255,255,255,0.5)');
    box(620, 290, 410, 440, 14, '#94a3b8'); box(635, 305, 380, 410, 8, '#fff');
    txt('DAFTAR KONTRAK', 825, 355, 38, '#111827', 900, 'center', 350);
    ['Agus', 'Beni', 'Dodi', 'Sugeng'].forEach((n, i) => txt(n, 825, 450 + i * 80, 46, '#334155', 700));
    const k = easeInOutCubic(progress(t, 31.4, 32.2));
    if (k > 0) { ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(735, 690); ctx.lineTo(735 + 185 * k, 690); ctx.stroke(); }
    box(395, 800, 290, 350, 70, '#1f2937');
    tokoh(t, 540, 1190, 0.76, BOS, t > 28.2 ? 'talk' : 'flat');
    box(90, 1060, 900, 60, 22, '#5b3a29'); box(120, 1110, 840, 290, 10, '#4a2e20');
    [0, 1].forEach((i) => { box(160 + i * 400, 1140, 360, 110, 10, '#5b3a29'); box(310 + i * 400, 1185, 60, 14, 7, '#d4af37'); });
    box(725, 880, 200, 130, 10, '#0f172a'); box(735, 890, 180, 100, 6, '#38bdf8'); box(810, 1010, 30, 50, 4, '#475569');
    box(150, 1030, 150, 36, 8, '#d4af37'); txt('MANAJER', 225, 1049, 22, '#422006', 900);
    if (t < 28.2) { const q = easeInOutCubic(progress(t, 24.4, 27.2)); bubble(t, 24.3, 'gaji buta...', lerp(-260, 330, q), 280, 450, '#dc2626', '#fff'); }
    bubble(t, 28.5, 'Saya dengar dari anak-anak,', 540, 240, 800); bubble(t, 30.0, 'dia memang malas.', 540, 390, 600);
  }],
  [33.75, (t) => { // ayah stroke
    ranjang(t, false); clock(930, 400, 16, 30);
    const k = easeInOutCubic(progress(t, 33.9, 36));
    tokoh(t, lerp(-260, 300, k), 1400, 0.76, SUGENG, 'sad');
    label(t, 35.8, 'Ayahnya kena stroke', 235);
  }],
  [38.15, (t) => { // menyuapi
    ranjang(t, false); clock(930, 400, 17, 2);
    tokoh(t, 400, 1400, 0.76, SUGENG, 'smile');
    const u = (Math.sin(t * 1.8) + 1) / 2;
    txt('🥣', 520, 1275, 130, '#fff'); txt('🥄', lerp(550, 815, u), lerp(1235, 1130, u), 110, '#fff');
    label(t, 39, 'Jam 5: mandi, makan, obat', 235);
  }],
  [43.75, (t) => { // jam dua pagi
    ranjang(t, true); clock(930, 400, 2, 0);
    ell(300, 1250, 400, 400, 'rgba(186,230,253,0.13)');
    tokoh(t, 300, 1560, 0.76, SUGENG, 'flat');
    box(90, 1400, 450, 30, 12, '#475569'); box(120, 1428, 22, 150, 8, '#334155'); box(490, 1428, 22, 150, 8, '#334155');
    box(160, 1255, 280, 150, 18, '#475569'); box(175, 1268, 250, 122, 10, '#0ea5e9'); txt(t > 47 ? '✅ Terkirim' : '📊 Laporan...', 300, 1330, 36, '#fff', 800, 'center', 230);
    label(t, 46.2, '02.00, dan dia masih bekerja', 235);
  }],
  [49.35, (t) => { // parkiran kantor
    sky('#fb923c', '#fed7aa'); ell(130, 760, 150, 150, '#fef08a');
    box(380, 330, 760, 760, 0, '#94a3b8'); rect(380, 330, 760, 36, '#64748b');
    for (let r = 0; r < 6; r++) for (let c = 0; c < 4; c++) box(430 + c * 160, 400 + r * 105, 120, 70, 8, (r * 3 + c * 5) % 7 < 3 ? '#fde68a' : '#7dd3fc');
    box(760, 920, 150, 170, 10, '#334155'); box(770, 930, 62, 160, 6, '#bae6fd'); box(838, 930, 62, 160, 6, '#bae6fd');
    [[60, 1010], [270, 1030]].forEach(([x, y]) => { box(x - 16, y - 330, 32, 330, 14, '#78350f'); [-2.4, -1.5, -0.6, 0.3].forEach((r) => ell(x + Math.cos(r) * 100, y - 330 + Math.sin(r) * 70, 125, 36, '#15803d', r)); });
    rect(0, 1090, W, H - 1090, '#4b5563'); rect(0, 1090, W, 20, '#9ca3af');
    [0, 1, 2, 3, 4].forEach((i) => poly([[i * 240 + 40, 1180], [i * 240 + 56, 1180], [i * 240 - 60, 1470], [i * 240 - 78, 1470]], '#f8fafc'));
    motor(70, 1175, 0.55, '#ef4444'); mobil(540, 1175, 0.6, '#2563eb'); motor(1010, 1175, 0.55, '#16a34a');
    tokoh(t, 250, 1440, 0.76, 'sari', 'sad'); tokoh(t, 830, 1440, 0.76, OBING, 'flat', -1);
    bubble(t, 51.3, 'Bing, kamu tahu dia dipecat', 520, 240, 800); bubble(t, 52.9, 'gara-gara omongan siapa?', 520, 390, 760);
  }],
  [55.55, (t) => { // pembelaan Obing
    sky('#7c2d12', '#1c1917');
    const z = lerp(1.15, 1.4, easeInOutCubic(progress(t, 55.6, 59.5)));
    pria(t, 540, 800 + 560 * z, z, OBING, t < 58 ? 'talk' : 'sad');
    bubble(t, 55.9, 'Tapi kan emang bener dia pulang jam empat!', 540, 250, 980, '#dc2626', '#fff');
  }],
  [59.55, (t) => { // hadis
    sky('#04261c', '#064e3b');
    for (let i = 0; i < 40; i++) ell((i * 263) % W, (i * 419) % 1300, 4, 4, `rgba(254,243,199,${0.25 + 0.25 * Math.sin(t * 1.5 + i)})`);
    rr(ctx, 70, 185, 940, 1125, 60); ctx.fillStyle = 'rgba(2,20,15,0.6)'; ctx.fill(); ctx.strokeStyle = '#d4af37'; ctx.lineWidth = 5; ctx.stroke();
    [[60, 'Seseorang bertanya:', 44, '#cbd5e1', 310], [65, '“Bagaimana jika yang aku katakan', 50, '#fff', 415], [66.6, 'itu memang ada pada saudaraku?”', 50, '#fff', 500], [69.6, 'Rasulullah ﷺ menjawab:', 44, '#cbd5e1', 655], [70.6, '“Jika memang ada padanya', 54, '#fff', 765], [72.4, 'maka engkau telah', 54, '#fff', 855], [73.2, 'MENGGIBAHNYA.', 68, '#fde047', 955], [75, 'Jika tidak ada,', 54, '#fff', 1070], [76.2, 'maka engkau telah', 54, '#fff', 1150], [77, 'MEMFITNAHNYA.”', 68, '#f87171', 1245]].forEach(([at, s, size, c, y]) => {
      const k = easeInOutCubic(progress(t, at, at + 0.6)); ctx.globalAlpha = k; txt(s, 540, y - 55 + (1 - k) * 28, size, c, 800, 'center', 870); ctx.globalAlpha = 1;
    });
    txt('HR. Muslim no. 2589', 540, 1270, 32, '#d4af37', 600);
  }],
  [79.15, (t) => { // pantry yang sama
    pantry(t);
    pria(t, 290, 1350, 0.78, OBING, t < 87 ? 'flat' : 'smile'); pria(t, 800, 1350, 0.78, REKAN2, t < 84 ? 'sly' : 'flat', -1);
    txt('☕', 440, 1190, 150, '#fff');
    label(t, 79.4, 'Minggu depannya', 190);
    if (t < 84.3) bubble(t, 81.2, 'Eh Bing, lu tau nggak si Dimas...', 570, 700, 900);
    else if (t < 86.8) bubble(t, 84.8, '. . .', 310, 700, 260, '#1f2937', '#fff');
    else bubble(t, 86.8, '...kopinya enak ya, hari ini.', 470, 700, 800);
  }],
  [90.15, (t) => { // meja Sugeng yang kosong
    sky('#475569', '#1e293b'); win(690, 640, 310, 330, '#fdba74');
    floorTiles(1230, '#334155', '#293548');
    kursi(830, 1450); meja2(1150, '#64748b');
    txt('☕', 215, 1085, 150, '#fff');
    ctx.save(); ctx.translate(510, 1010); ctx.rotate(-0.05);
    box(-205, -235, 410, 380, 22, '#d4af37'); rr(ctx, -180, -210, 360, 330, 12); ctx.fillStyle = '#fef3c7'; ctx.fill(); ctx.save(); ctx.clip();
    pria(1, -85, 215, 0.38, SUGENG); pria(1, 95, 215, 0.38, AYAH);
    ctx.restore(); ctx.restore();
    ctx.save(); ctx.translate(705, 1180); ctx.rotate(-0.2); box(-75, -20, 150, 40, 8, 'rgba(253,230,138,0.75)'); ctx.restore();
    const line = (at, s, y, c) => { const q = easeInOutCubic(progress(t, at, at + 0.7)); ctx.globalAlpha = q; txt(s, 540, y + (1 - q) * 25, 48, c, 800, 'center', 940); ctx.globalAlpha = 1; };
    box(55, 185, 970, 390, 55, 'rgba(15,23,42,0.86)');
    line(90.4, 'Kalau bohong, itu fitnah.', 262, '#f87171'); line(92.6, 'Kalau benar, itu ghibah.', 335, '#fff');
    line(95.4, 'Dan kamu tidak pernah tahu,', 425, '#fde047'); line(97.3, 'kalimatmu akan berhenti di hidup siapa.', 495, '#fde047');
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
const vo = new Audio('/assets/audio/tapikan-emang-bener-voiceover.mp3');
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
const EVENTS = [[0.3, low], [2.8, soft], [9.4, pop], [15.8, pop], [19.4, pop], [20.6, pop], [21.8, pop], [28.5, pop], [31.6, low], [35.8, low], [39, soft], [47, ding],
  [51.5, pop], [55.9, low], [60, soft], [70.6, ding], [75, ding], [81.2, pop], [87, soft], [90.4, soft], [95.4, ding]];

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
  const mime = recMime(true), name = 'tapi-kan-emang-bener.' + REC_EXT, chunks = [];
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

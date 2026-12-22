import { drawSubtitles } from '/src/engine/subtitle.js';
import { drawRoundedRect as rr } from '/src/engine/shapes.js';
import { clamp, easeInOutCubic, lerp, progress } from '/src/engine/math.js';
import { startRecordProgress, recMime, REC_EXT } from '/src/engine/recordProgress.js';
import { BANGKRUT_SUBTITLES as SUBS } from '/src/scenes/bangkrutSubtitles.js';

const $ = (id) => document.getElementById(id);
const W = 1080, H = 1920, DURATION = 89.7;   // panjang video mengikuti voiceover; adegan dirancang 0-97 detik
// Peta [waktu audio, waktu adegan]; agar tiap kalimat adegan jatuh tepat saat diucapkan.
const WARP = [[0,0],[0.08,0.3],[4.14,4.2],[4.56,4.5],[7.1,7.8],[7.76,8.1],[10.18,9.95],[11.84,11.75],[13.3,13.6],[13.78,13.9],[15.06,15.2],[16.7,16.6],[18.52,19],[19.14,19.3],[22.86,22.5],[23.82,24.4],[24.38,24.7],[25.8,26.4],[28.94,29.8],[29.38,30.1],[31.24,34],[31.7,34.3],[32.96,36.6],[35.46,39.6],[36,39.9],[39.1,42.55],[40.46,44.8],[41.08,45.1],[43.54,47.6],[46.02,51.6],[46.56,51.9],[49.44,53],[51.28,56.4],[52.68,57.7],[53.54,58.7],[55.14,60.4],[55.62,60.7],[60.38,66.6],[60.9,66.9],[66.42,71.3],[68.52,73.8],[69.08,74.1],[71.42,77.6],[71.98,77.9],[75.9,82.4],[76.44,82.7],[81.94,87.6],[82.48,87.9],[85,91.6],[85.56,91.9],[89.08,96.6],[89.7,97]];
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
const SCENES = [
  [0, (t) => { // timbangan pahala terkuras
    sky('#0f172a', '#312e81');
    const k = easeInOutCubic(progress(t, 4.6, 7.3));
    timbangan(t, 540, 1280, 0.91, 1 - k, 0.12 + k * 0.6, Math.round(14608250 * (1 - k)).toLocaleString('id-ID'));
    for (let i = 0; i < 16; i++) { const u = (t * 0.7 + i / 16) % 1; if (k > 0.02 && k < 0.98) ell(200 - u * 260 + Math.sin(i) * 90, 900 - u * 850, 34, 25, `rgba(250,204,21,${1 - u})`, u * 6); }
  }],
  [7.95, (t) => { // tahajud di kamar
    kamar('#0b1228', 3, 0); ell(850, 420, 60, 60, '#fef3c7');
    box(560, 1190, 500, 120, 40, '#14532d');
    woman(t, 810, 1270, 0.72, MUKENA, { pray: true });
    bubble(t, 8.4, '🌙 Tahajud, jam 3 pagi', 340, 240, 620);
  }],
  [9.85, (t) => { // umrah
    sky('#38bdf8', '#fef3c7');
    [90, 990].forEach((x) => { box(x - 45, 280, 90, 700, 20, '#f5f5f4'); poly([[x - 75, 290], [x, 120], [x + 75, 290]], '#a8a29e'); });
    box(250, 470, 580, 530, 14, '#111827'); rect(250, 590, 580, 70, '#d4af37'); box(640, 760, 130, 240, 40, '#d4af37');
    floorTiles(1000, '#f5f5f4', '#e7e5e4');
    woman(t, 330, 1300, 0.6, MUKENA, { mood: 'smile' });
    bubble(t, 10.2, '🕋 Umrah 3 kali', 540, 280, 510);
  }],
  [11.65, (t) => { // kurban
    sky('#7dd3fc', '#e0f2fe'); mosque(720, 930, 0.62);
    rect(0, 920, W, H, '#84cc16');
    box(470, 910, 470, 230, 100, '#a16207'); [520, 620, 790, 880].forEach((x) => box(x - 30, 1090, 60, 190, 25, '#854d0e'));
    ell(985, 890, 150, 135, '#a16207'); ell(1030, 960, 100, 70, '#fcd34d'); ell(940, 850, 19, 25, INK); ell(1040, 850, 19, 25, INK);
    ell(875, 750, 25, 85, '#f5f5f4', -0.7); ell(1085, 750, 25, 85, '#f5f5f4', 0.7);
    woman(t, 230, 1300, 0.7, RATNA, { mood: 'smile' });
    bubble(t, 12, '🐄 Kurban sapi tiap tahun', 540, 280, 700);
  }],
  [13.75, (t) => { // merasa aman
    ruangTamu();
    timbangan(t, 735, 870, 0.55, 1, 0);
    woman(t, 270, 1320, 0.86, RATNA, { mood: 'smile' });
    bubble(t, 15.2, 'Alhamdulillah.', 340, 220, 450); bubble(t, 16.6, 'Kayaknya surga saya udah aman.', 560, 360, 860);
  }],
  [19.15, (t) => { // membentak di dapur
    dapur();
    const hit = t > 22.5, shake = hit ? Math.sin(t * 45) * 9 * (1 - progress(t, 22.5, 24)) : 0;
    const fall = easeInOutCubic(progress(t, 20.3, 21.1));
    if (fall < 1) ell(710, lerp(960, 1270, fall), 110, 32, '#fff', fall * 3);
    else [[620, 1290, -0.5], [720, 1320, 0.7], [800, 1275, 0.2], [670, 1350, 1.4]].forEach(([x, y, r]) => poly([[x, y - 45], [x + 70 * Math.cos(r), y + 25], [x - 55, y + 30 * Math.sin(r + 1)]], '#fff'));
    bubble(t, 20.9, 'PRANG!', 720, 1150, 300, '#fde047');
    woman(t, 240 + shake, 1330, 0.82, RATNA, { mood: t > 22.2 ? 'talk' : 'flat' });
    woman(t, 900, 1300, 0.7, YUNI, { mood: 'sad', flip: -1 });
    bubble(t, 22.5, 'DASAR BODOH!', 400, 330, 620, '#dc2626', '#fff');
  }],
  [24.55, (t) => { // menuduh di ruang tamu
    ruangTamu();
    woman(t, 480, 1070, 0.42, { hijab: '#a16207', dress: '#facc15' }, { mood: t > 27.3 ? 'talk' : 'flat' });
    woman(t, 690, 1070, 0.42, { hijab: '#0369a1', dress: '#7dd3fc' }, { mood: 'flat' });
    woman(t, 215, 1330, 0.78, RATNA, { mood: 'talk' });
    woman(t, 885, 1330, 0.72, YUNI, { mood: t > 27.5 ? 'cry' : 'sad', tears: t > 27.5, flip: -1 });
    bubble(t, 26.4, 'Kamu yang nyuri cincin saya, kan?!', 540, 240, 900, '#dc2626', '#fff');
    bubble(t, 28.2, 'Ya ampun...', 660, 560, 330, '#1f2937', '#fff');
  }],
  [29.95, (t) => { // gaji dipotong
    ruangTamu();
    box(90, 1110, 900, 90, 25, '#78350f');
    woman(t, 260, 1130, 0.68, RATNA, { mood: 'flat' });
    woman(t, 830, 1130, 0.65, YUNI, { mood: t > 31.8 ? 'cry' : 'sad', tears: t > 31.8, flip: -1 });
    const k = easeInOutCubic(progress(t, 31, 32)), x = lerp(700, 330, k);
    box(x - 130, 1020, 260, 150, 18, '#86efac'); box(x - 105, 1045, 210, 100, 14, '#22c55e'); txt('GAJI', x, 1097, 58, '#052e16', 900);
    bubble(t, 31.9, 'Dua bulan, saya potong.', 430, 290, 720, '#dc2626', '#fff');
  }],
  [34.15, (t) => { // cincin ketemu di kamar
    kamar('#bae6fd');
    tas(510, 1010, 0.85);
    const k = easeInOutCubic(progress(t, 36.6, 37.8)), y = lerp(880, 590, k);
    ctx.globalAlpha = k; ctx.beginPath(); ctx.arc(510, y, 78, 0, 7); ctx.strokeStyle = '#ca8a04'; ctx.lineWidth = 25; ctx.stroke();
    ell(510, y - 95, 50, 50, '#22d3ee'); txt('✨', 650, y - 130, 100, '#fff'); txt('✨', 355, y + 10, 76, '#fff'); ctx.globalAlpha = 1;
    woman(t, 860, 1330, 0.7, RATNA, { mood: t < 37.4 ? 'flat' : 'talk', flip: -1 });
    bubble(t, 37.7, 'Loh... ternyata di tas saya.', 540, 230, 780);
  }],
  [39.75, (t) => { // pergi, digunjing tetangga
    sky('#fb923c', '#fed7aa');
    house(810, 990, 0.95, '#fce7f3', '#9f1239');
    woman(t, 905, 790, 0.2, RATNA, { mood: 'flat' });
    rect(0, 990, W, H, '#a8a29e'); for (let x = 20; x < W; x += 230) rect(x, 1240, 130, 24, '#f5f5f4');
    woman(t, 150, 1050, 0.48, { hijab: '#a16207', dress: '#facc15' }, { mood: 'sly' });
    woman(t, 335, 1050, 0.48, { hijab: '#0369a1', dress: '#7dd3fc' }, { mood: 'talk', flip: -1 });
    const x = lerp(850, 430, progress(t, 39.9, 42.5));
    woman(t, x, 1350, 0.66, YUNI, { mood: 'cry', tears: true, flip: -1 }); tas(x - 160, 1290, 0.55);
    bubble(t, 40.5, 'Itu yang nyuri cincin...', 390, 270, 620, '#1f2937', '#fff');
    bubble(t, 41.4, 'Pencuri.', 250, 430, 300, '#dc2626', '#fff');
  }],
  [42.55, (t) => { // sampai di kampung
    desa(t, true);
    const k = easeInOutCubic(progress(t, 42.6, 44.3));
    woman(t, 300, 1180, 0.6, IBU, { mood: 'sad' });
    woman(t, lerp(960, 640, k), lerp(1380, 1270, k), 0.68, YUNI, { mood: 'cry', tears: true, flip: -1 }); tas(lerp(1110, 800, k), lerp(1340, 1240, k), 0.55);
    bubble(t, 43.4, 'Nak... kamu kenapa?', 420, 270, 640);
  }],
  [44.95, (t) => hadith(t, [
    [45.3, 'Rasulullah ﷺ bertanya:', 48, '#cbd5e1'], [47.6, '“Tahukah kalian,', 62, '#fff'], [48.6, 'siapa orang', 62, '#fff'], [49.5, 'yang bangkrut?”', 62, '#fde047'],
  ])],
  [51.75, (t) => { // amal dan kezaliman di timbangan
    desert(t, '#0c4a6e', '#fdba74');
    timbangan(t, 540, 1290, 0.95, progress(t, 52.2, 55.4), 0.6 * progress(t, 56.5, 59.6));
    [[52.6, '🕌 Salat', 260], [53.7, '🌙 Puasa', 540], [54.7, '💰 Zakat', 820]].forEach(([at, s, x], i) => { if (t < 56.4) bubble(t, at, s, x, 280 + i * 45, 300); });
    [[56.7, 'Mencaci', 290], [57.7, 'Menuduh', 690], [58.7, 'Makan harta orang', 540]].forEach(([at, s, x], i) => bubble(t, at, s, x, 270 + i * 130, i === 2 ? 540 : 330, '#dc2626', '#fff'));
    ctx.globalAlpha = progress(t, 52.3, 53); txt('HR. Muslim no. 2581 (ringkasan)', 540, 205, 30, '#fff', 600); ctx.globalAlpha = 1;
  }],
  [60.55, (t) => { // pahala berpindah
    desert(t, '#1c1917', '#78350f');
    const k = progress(t, 61.2, 66.3);
    timbangan(t, 370, 930, 0.6, 1 - k, 0.6);
    [[YUNI, 830, 1330, 0.62], [IBU, 535, 1350, 0.55], [{ hijab: '#292524', dress: '#57534e' }, 250, 1360, 0.5]].forEach(([l, x, y, s]) => woman(t, x, y, s, l, { mood: k > 0.75 ? 'smile' : 'flat' }));
    for (let i = 0; i < 14; i++) { const u = (t * 0.55 + i / 14) % 1; if (k > 0 && k < 1) ell(lerp(170, [830, 535, 250][i % 3], u), lerp(640, 950, u) - Math.sin(u * Math.PI) * 280, 34, 24, '#facc15', u * 6); }
    bubble(t, 62.2, 'untuk Yuni', 830, 690, 350);
  }],
  [66.75, (t) => { // dosa ditimpakan
    desert(t, '#0c0a09', '#7f1d1d');
    timbangan(t, 540, 960, 0.68, 0, 0.6 + 0.4 * progress(t, 67.6, 71), '0');
    for (let i = 0; i < 6; i++) { const u = progress(t, 67.3 + i * 0.6, 68.3 + i * 0.6); if (u > 0 && u < 1) ell(800, lerp(-100, 800, u * u), 70, 50, '#18181b'); }
    woman(t, 270, 1370, 0.55, RATNA, { mood: 'cry', tears: true });
    const sink = easeInOutCubic(progress(t, 71.3, 73.8));
    const g = ctx.createLinearGradient(0, 1400, 0, 650); g.addColorStop(0, `rgba(239,68,68,${0.85 * sink})`); g.addColorStop(1, 'rgba(239,68,68,0)'); rect(0, 650, W, H - 650, g);
    for (let i = 0; i < 11; i++) { ctx.globalAlpha = sink; txt('🔥', 50 + i * 98, 1370 - (i % 3) * 35 + Math.sin(t * 6 + i) * 18, 120, '#fff'); ctx.globalAlpha = 1; }
  }],
  [73.95, (t) => {
    sky('#1f2937', '#030712');
    const z = lerp(1.25, 1.55, easeInOutCubic(progress(t, 74, 77.7)));
    woman(t, 540, 690 + 540 * z, z, RATNA, { mood: 'cry', tears: true });
  }],
  [77.75, (t) => { // terbangun
    kamar('#fdba74');
    box(510, 1220, 560, 120, 40, '#14532d');
    woman(t, 790, 1300, 0.78, MUKENA, { mood: t < 79.2 ? 'sad' : 'cry', tears: true });
    bubble(t, 79.6, 'Astagfirullah... cuma mimpi.', 530, 230, 800);
  }],
  [82.55, (t) => { // menelepon
    sky('#1e293b', '#0f172a');
    split('BU HAJI, DI KOTA', 'YUNI, DI KAMPUNG', (y) => {
      rect(70, y, 940, 490, '#ddd6fe'); win(770, y + 70, 180, 210, '#fdba74'); box(560, y + 360, 450, 130, 30, '#6366f1');
      woman(t, 330, y + 520, 0.55, MUKENA, { mood: 'cry', tears: true });
      box(515, y + 210, 85, 150, 22, '#0f172a'); txt('📞', 557, y + 285, 55, '#fff');
    }, (y) => {
      rect(70, y, 940, 490, '#bae6fd'); poly([[70, y + 330], [330, y + 60], [620, y + 330]], '#4d7c0f'); rect(70, y + 320, 940, 170, '#84cc16'); house(830, y + 420, 0.42, '#fef3c7', '#b45309');
      woman(t, 410, y + 520, 0.55, YUNI, { mood: t < 86.3 ? 'flat' : 'cry', tears: t > 86.3 });
      const sh = Math.sin(t * 38) * (t < 85.4 ? 5 : 0); box(590 + sh, y + 210, 85, 150, 22, '#0f172a'); txt('📞', 632 + sh, y + 285, 55, '#fff');
    }, t, 82.7);
  }],
  [87.75, (t) => { // datang minta maaf langsung
    desa(t, false);
    const k = easeInOutCubic(progress(t, 88, 91.5));
    woman(t, lerp(200, 375, k), 1340, 0.66, RATNA, { mood: t < 92 ? 'cry' : 'smile', tears: true });
    woman(t, lerp(880, 705, k), 1340, 0.66, YUNI, { mood: t < 92 ? 'sad' : 'smile', tears: t < 93, flip: -1 });
    const line = (at, s, y) => { const q = easeInOutCubic(progress(t, at, at + 0.7)); ctx.globalAlpha = q; box(70, y - 55, 940, 110, 55, 'rgba(15,23,42,0.82)'); txt(s, 540, y, 48, '#fde047', 800, 'center', 880); ctx.globalAlpha = 1; };
    if (t < 91.8) line(88.2, 'Selagi masih bisa minta maaf, mintalah.', 250); else line(92, 'Di sana, kita tidak bisa membayar dengan uang.', 250);
  }],
];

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
const vo = new Audio('/assets/audio/bangkrut-voiceover.mp3');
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
const EVENTS = [[0.2, soft], [4.6, low], [7.1, low], [8.6, pop], [10, pop], [11.6, pop], [15.2, pop], [16.6, ding], [22.5, low], [26.4, low],
  [30.8, pop], [31.9, pop], [36.6, ding], [40.2, soft], [45.3, soft], [52.1, soft], [56.7, low], [57.7, low], [58.7, low], [62.2, pop], [63.5, pop], [64.8, pop],
  ...[67.8, 68.4, 69, 69.6, 70.2, 70.8].map((t) => [t, low]), [78, soft], [82.7, pop], [84.7, ding], [88, soft], [92, ding]];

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
  const mime = recMime(true), name = 'orang-yang-bangkrut-di-akhirat.' + REC_EXT, chunks = [];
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

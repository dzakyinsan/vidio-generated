import { drawSubtitles } from '/src/engine/subtitle.js';
import { drawRoundedRect as rr } from '/src/engine/shapes.js';
import { clamp, easeInOutCubic, lerp, progress } from '/src/engine/math.js';
import { startRecordProgress, recMime, REC_EXT } from '/src/engine/recordProgress.js';
import { ENAK_SUBTITLES as SUBS } from '/src/scenes/enakSubtitles.js';

const $ = (id) => document.getElementById(id);
const W = 1080, H = 1920, DURATION = 82.9;   // panjang video mengikuti voiceover; adegan dirancang 0-96 detik
// Peta [waktu audio, waktu adegan]; agar tiap kalimat adegan jatuh tepat saat diucapkan.
const WARP = [[0,0],[0.02,0.3],[3.4,4],[3.74,4.3],[8.3,8],[8.74,8.3],[10.66,11.02],[12.1,13.2],[12.46,13.5],[14.04,15.76],[15.6,18.6],[15.98,18.9],[17.36,21.08],[18.76,24],[19.26,24.3],[22.38,29.4],[22.68,29.7],[25.84,33.4],[26.3,33.7],[28.24,35.6],[29.64,38.4],[30.26,38.7],[32.76,41.2],[35.84,43.6],[36.38,43.9],[40.52,48.4],[41.12,48.7],[45.58,53.6],[46.16,53.9],[48.76,56.8],[51.14,59.6],[51.46,59.9],[53.56,64],[54.12,64.3],[63.7,73],[64.26,73.3],[67.3,75.8],[69.72,78.4],[70.18,78.7],[75.78,84.4],[76.36,84.7],[77.28,85.9],[78.86,89.8],[79.02,90.1],[82.1,95],[82.9,96]];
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
const DEWI = { hijab: '#d97706', dress: '#fcd34d' }, RANI = { hijab: '#7e22ce', dress: '#d8b4fe' };
function man(t, x, y, s, mood = 'smile', asleep = false) {
  ctx.save(); ctx.translate(x, y + Math.sin(t * 2 + x) * 4); ctx.scale(s, s);
  ell(0, 6, 180, 28, 'rgba(0,0,0,0.16)');
  box(-165, -440, 330, 440, 110, '#0369a1');
  ell(0, -560, 140, 158, SKIN);
  ctx.beginPath(); ctx.arc(0, -620, 143, Math.PI, 0); ctx.fillStyle = INK; ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.lineCap = 'round';
  [-50, 50].forEach((ex, i) => {
    if (asleep) { ctx.beginPath(); ctx.arc(ex, -572, 22, 0.2, Math.PI - 0.2); ctx.stroke(); } else { ell(ex, -568, 17, 23, INK); ell(ex + 6, -578, 6, 6, '#fff'); }
    const d = mood === 'sad' ? (i ? -18 : 18) : 0;
    ctx.beginPath(); ctx.moveTo(ex - 26, -616 + d); ctx.lineTo(ex + 26, -616 - d); ctx.stroke();
  });
  ctx.beginPath(); if (mood === 'sad') ctx.arc(0, -445, 42, Math.PI + 0.5, -0.5); else ctx.arc(0, -510, 56, 0.55, Math.PI - 0.55); ctx.stroke();
  ctx.restore();
}
function phone(x, y, s, draw) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  box(-270, -500, 540, 1000, 70, '#0f172a');
  ctx.save(); rr(ctx, -240, -450, 480, 900, 40); ctx.clip(); draw(); ctx.restore();
  ctx.restore();
}
function pantai() {
  rect(-260, -460, 520, 450, '#7dd3fc'); ell(110, -280, 90, 90, '#fde047');
  rect(-260, -30, 520, 190, '#0ea5e9'); rect(-260, 160, 520, 320, '#fde68a');
  box(-205, -200, 30, 430, 15, '#78350f'); [-2.4, -1.5, -0.6, 0.4].forEach((r) => ell(-190 + Math.cos(r) * 120, -200 + Math.sin(r) * 90, 150, 38, '#166534', r));
  txt('Bali 🌴✨', 0, -390, 58, '#fff', 900);
}
function meja(y, c = '#78350f') { box(90, y, 900, 70, 25, c); box(150, y + 50, 50, 210, 15, c); box(880, y + 50, 50, 210, 15, c); }
function martabak(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  box(-190, -130, 380, 130, 22, '#dc2626'); txt('MARTABAK', 0, -65, 56, '#fef08a', 900);
  ctx.restore();
}
function kontrakan(night) {
  rect(0, 0, W, H, night ? '#57534e' : '#d9f99d'); floorTiles(1130, night ? '#44403c' : '#e7e5e4', night ? '#3b3633' : '#d6d3d1');
  win(80, 310, 260, 330, '#0b1228'); clock(890, 370, night ? 1 : 8, 15);
  box(455, 290, 250, 320, 16, '#fef3c7'); txt('🗓️', 580, 450, 150, '#000');
  ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(1010, 560); ctx.lineTo(950, 680); ctx.lineTo(1015, 780); ctx.lineTo(960, 900); ctx.stroke();
}
function kertas(x, y, s, a, teks = true) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s);
  box(-400, -500, 800, 1000, 30, '#fffdf5');
  ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.strokeStyle = '#b91c1c';
  ctx.strokeRect(-280, -200, 560, 500); ctx.beginPath(); ctx.moveTo(-340, -190); ctx.lineTo(0, -440); ctx.lineTo(340, -190); ctx.stroke();
  [[-160, 1, '#0369a1'], [160, 1, '#d97706'], [0, 0.72, '#16a34a']].forEach(([px, k, c]) => {
    ctx.strokeStyle = c; const b = 270, h = 340 * k;
    ctx.beginPath(); ctx.arc(px, b - h, 58 * k, 0, 7); ctx.moveTo(px, b - h + 58 * k); ctx.lineTo(px, b - 90 * k); ctx.lineTo(px - 55 * k, b); ctx.moveTo(px, b - 90 * k); ctx.lineTo(px + 55 * k, b);
    ctx.moveTo(px - 75 * k, b - h + 120 * k); ctx.lineTo(px + 75 * k, b - h + 120 * k); ctx.stroke();
  });
  txt('❤️', 0, -270, 110, '#000'); if (teks) txt('Rumahku paling enak', 0, 410, 66, '#7c2d12', 900, 'center', 740);
  ctx.restore();
}
function rs() {
  rect(0, 0, W, H, '#e0f2fe'); floorTiles(1130, '#f1f5f9', '#e2e8f0'); rect(0, 830, W, 45, '#7dd3fc');
  box(70, 300, 300, 530, 20, '#f8fafc'); box(130, 370, 180, 180, 20, '#bae6fd'); ell(320, 620, 22, 22, '#94a3b8');
  box(830, 300, 170, 170, 30, '#dc2626'); box(897, 325, 36, 120, 10, '#fff'); box(855, 367, 120, 36, 10, '#fff');
  box(470, 960, 560, 70, 25, '#64748b'); [520, 700, 880].forEach((x) => box(x, 790, 130, 180, 35, '#94a3b8'));
}
function kursi(x, y) { box(x - 120, y - 480, 240, 300, 60, '#854d0e'); box(x - 140, y - 210, 280, 70, 25, '#a16207'); box(x - 110, y - 160, 40, 160, 15, '#713f12'); box(x + 70, y - 160, 40, 160, 15, '#713f12'); }
const reveal = (t, at, x, y, s) => { const k = easeInOutCubic(progress(t, at, at + 0.5)); if (k <= 0) return; ctx.globalAlpha = k; box(x - 270, y - 55, 540, 110, 55, 'rgba(15,23,42,0.88)'); txt(s, x, y + 2, 44, '#fde047', 800, 'center', 500); ctx.globalAlpha = 1; };
const SCENES = [
  [0, (t) => { // scroll tengah malam
    kamar('#0b1228', 11, 0); rect(0, 0, W, H, 'rgba(3,7,18,0.55)');
    woman(t, 265, 1330, 0.8, DEWI, { mood: t < 5.5 ? 'flat' : 'sad' });
    const k = easeInOutCubic(progress(t, 3.9, 4.8));
    phone(775, 800, lerp(0.42, 0.78, k), () => { pantai(); woman(t, 60, 400, 0.6, RANI, { mood: 'smile' }); });
    bubble(t, 6.3, 'Kok hidup dia enak terus, ya?', 500, 240, 800);
  }],
  [8.15, (t) => {
    sky('#1e293b', '#0f172a');
    split('RANI', 'DEWI', (y) => {
      rect(70, y, 940, 490, '#3b0764'); [220, 540, 860].forEach((x) => { ell(x, y + 90, 75, 75, 'rgba(253,224,71,0.3)'); txt('💡', x, y + 90, 80, '#fff'); });
      woman(t, 360, y + 520, 0.55, RANI, { mood: 'smile' }); box(560, y + 370, 420, 120, 30, '#fff'); txt('🥩🍝🍰', 770, y + 330, 100, '#fff');
    }, (y) => {
      rect(70, y, 940, 490, '#d9f99d');
      woman(t, 360, y + 520, 0.55, DEWI, { mood: 'sad' }); box(560, y + 370, 420, 120, 30, '#a16207'); ell(770, y + 365, 160, 45, '#fff');
      [690, 770, 850].forEach((x) => box(x - 38, y + 315, 76, 55, 14, '#b45309'));
    }, t, 8.3);
  }],
  [13.35, (t) => {
    sky('#1e293b', '#0f172a');
    split('RANI', 'DEWI', (y) => {
      rect(70, y, 940, 490, '#bae6fd'); rect(70, y + 390, 940, 100, '#64748b');
      const x = 560 + Math.sin(t * 2) * 25;
      box(x - 330, y + 210, 660, 190, 70, '#dc2626'); box(x - 200, y + 100, 380, 170, 70, '#dc2626'); box(x - 150, y + 135, 280, 105, 40, '#e0f2fe');
      [-200, 200].forEach((d) => { ell(x + d, y + 400, 82, 82, '#111827'); ell(x + d, y + 400, 38, 38, '#cbd5e1'); }); txt('✨', x + 320, y + 130, 100, '#fff');
    }, (y) => {
      rect(70, y, 940, 490, '#fed7aa'); rect(70, y + 410, 940, 80, '#a8a29e');
      const x = lerp(590, 690, (t * 0.12) % 1);
      woman(t, x - 310, y + 510, 0.53, DEWI, { mood: 'sad' });
      [-40, 220].forEach((d) => { ell(x + d, y + 390, 85, 85, '#111827'); ell(x + d, y + 390, 40, 40, '#cbd5e1'); });
      box(x - 60, y + 230, 310, 120, 50, '#2563eb'); box(x - 40, y + 190, 200, 70, 30, '#111827'); box(x + 210, y + 110, 40, 200, 18, '#334155'); box(x + 150, y + 100, 150, 38, 18, '#334155');
      txt('💨', x - 120, y + 180 + Math.sin(t * 4) * 15, 110, '#fff');
    }, t, 13.5);
  }],
  [18.75, (t) => {
    sky('#1e293b', '#0f172a');
    split('RANI', 'DEWI', (y) => {
      rect(70, y, 940, 490, '#fce7f3');
      woman(t, 390, y + 520, 0.56, RANI, { mood: 'smile' }); txt('💐', 730, y + 280, 310, '#fff');
    }, (y) => {
      rect(70, y, 940, 490, '#e5e7eb');
      woman(t, 360, y + 520, 0.55, DEWI, { mood: 'sad' });
      box(580, y + 110, 380, 350, 25, '#fff'); txt('TAGIHAN', 770, y + 190, 56, '#111827', 900); txt('LISTRIK', 770, y + 260, 56, '#111827', 900); txt('Rp 687.000', 770, y + 370, 56, '#dc2626', 900, 'center', 340);
    }, t, 18.9);
  }],
  [24.15, (t) => { // suami pulang
    kontrakan(false);
    woman(t, 830, 1150, 0.72, DEWI, { mood: 'flat', flip: -1 });
    const k = easeInOutCubic(progress(t, 24.3, 26.2));
    man(t, lerp(-260, 280, k), 1150, 0.76);
    meja(1120); box(720, 990, 95, 150, 25, '#0f172a');
    martabak(lerp(-240, 310, k), 1110, 0.85);
    bubble(t, 26.5, 'Bun, Ayah bawa martabak!', 390, 230, 700);
  }],
  [29.55, (t) => { // anak menunjukkan gambar
    kontrakan(false);
    woman(t, 835, 1150, 0.72, DEWI, { mood: 'flat' }); box(720, 930, 95, 150, 25, '#0f172a');
    child(t, 330, 1310, 0.78);
    kertas(360, 690 + Math.sin(t * 5) * 18, 0.29, -0.12, false);
    bubble(t, 30.3, 'Bunda, lihat gambar aku!', 390, 290, 700);
    bubble(t, 31.9, '...', 830, 440, 210, '#1f2937', '#fff');
  }],
  [33.55, (t) => { // kalimat yang menyakiti
    kontrakan(false);
    woman(t, 830, 1150, 0.75, DEWI, { mood: 'talk', flip: -1 });
    man(t, 270, 1150, 0.76, t > 35.8 ? 'sad' : 'smile');
    meja(1120); martabak(310, 1110, 0.85);
    bubble(t, 33.9, 'Suami orang ngajak ke Bali.', 590, 210, 780, '#dc2626', '#fff');
    bubble(t, 35.6, 'Kamu cuma bisa beli martabak.', 560, 360, 840, '#dc2626', '#fff');
  }],
  [38.55, (t) => { // rumah sakit
    rs();
    woman(t, 780, 1100, 0.62, RANI, { mood: 'cry', tears: true });
    const k = easeInOutCubic(progress(t, 38.7, 41));
    woman(t, lerp(-250, 290, k), 1340, 0.68, DEWI, { mood: t > 41 ? 'sad' : 'flat' });
    child(t, lerp(-480, 90, k), 1340, 0.46);
    bubble(t, 41.4, 'Itu... Rani?', 390, 250, 370);
  }],
  [43.75, (t) => { // Rani bicara
    rs();
    woman(t, 285, 1280, 0.78, DEWI, { mood: 'sad' }); woman(t, 800, 1280, 0.78, RANI, { mood: 'cry', tears: true, flip: -1 });
    bubble(t, 44.1, 'Enak ya kamu, Wi.', 660, 195, 520); bubble(t, 45.5, 'Suamimu pulang tiap malam.', 600, 340, 780); bubble(t, 47.1, 'Kamu punya anak.', 670, 485, 510);
  }],
  [48.55, (t) => {
    sky('#1f2937', '#030712');
    const z = lerp(1.15, 1.45, easeInOutCubic(progress(t, 48.6, 53.7)));
    woman(t, 540, 700 + 540 * z, z, RANI, { mood: 'cry', tears: true });
    txt('🧸', 910, 1230, 190, '#fff');
    bubble(t, 48.9, 'Aku nunggu sembilan tahun.', 540, 200, 780);
  }],
  [53.75, (t) => { // foto Bali, kamera mundur
    sky('#451a03', '#1c1917');
    const k = easeInOutCubic(progress(t, 54.5, 56));
    ctx.save(); ctx.translate(540, 770); const s = lerp(1.7, 0.92, k); ctx.scale(s, s);
    box(-540, -600, 1080, 1200, 30, '#fde68a'); rect(-540, -600, 1080, 520, '#7dd3fc'); rect(-540, -80, 1080, 250, '#0ea5e9');
    ell(330, -400, 120, 120, '#fde047');
    woman(t, -190, 520, 0.66, RANI, { mood: k > 0.7 ? 'sad' : 'smile' });
    box(120, 260, 330, 230, 40, '#f8fafc'); box(150, 90, 270, 230, 50, '#e2e8f0'); txt('🥥', 285, 210, 130, '#fff');
    ctx.restore();
    reveal(t, 55.6, 540, 215, 'Ternyata sendirian');
  }],
  [56.75, (t) => { // restoran, kursi kosong
    sky('#3b0764', '#1e1b4b');
    [210, 540, 870].forEach((x) => { ell(x, 310, 110, 110, 'rgba(253,224,71,0.25)'); txt('💡', x, 310, 110, '#fff'); });
    kursi(825, 1330);
    woman(t, 260, 1280, 0.7, RANI, { mood: 'sad' });
    box(330, 1040, 410, 70, 25, '#fff'); box(500, 1100, 70, 250, 20, '#cbd5e1'); txt('🍝', 535, 975, 150, '#fff');
    reveal(t, 57.8, 720, 620, 'Kursinya kosong');
  }],
  [59.75, (t) => { // toko bunga
    sky('#fce7f3', '#fbcfe8'); floorTiles(1150, '#e7e5e4', '#d6d3d1');
    for (let i = 0; i < 5; i++) txt(['🌷', '🌻', '🌹', '🌼', '🌺'][i], 130 + i * 205, 330, 190, '#fff');
    box(120, 200, 840, 30, 12, '#78350f');
    woman(t, 270, 1320, 0.72, RANI, { mood: 'sad' }); txt('💐', 735, 830, 400, '#fff');
    const k = easeInOutCubic(progress(t, 61.2, 62)); ctx.globalAlpha = k;
    box(520, 1010, 500, 250, 30, '#fff'); txt('Untuk: Rani', 770, 1090, 58, '#111827', 800); txt('Dari: Rani', 770, 1180, 58, '#dc2626', 900); ctx.globalAlpha = 1;
  }],
  [64.15, (t) => { // hadis
    sky('#04261c', '#064e3b');
    for (let i = 0; i < 40; i++) ell((i * 263) % W, (i * 419) % 1300, 4, 4, `rgba(254,243,199,${0.25 + 0.25 * Math.sin(t * 1.5 + i)})`);
    rr(ctx, 70, 205, 940, 1070, 60); ctx.fillStyle = 'rgba(2,20,15,0.6)'; ctx.fill(); ctx.strokeStyle = '#d4af37'; ctx.lineWidth = 5; ctx.stroke();
    [[64.5, 'Rasulullah ﷺ bersabda:', 46, '#cbd5e1'], [65.6, '“Lihatlah orang', 60, '#fff'], [66.3, 'yang di bawahmu,', 60, '#fde047'], [67.3, 'dan jangan melihat', 60, '#fff'], [68.1, 'orang yang di atasmu.', 60, '#f87171'], [69.4, 'Itu lebih pantas,', 52, '#cbd5e1'], [70.2, 'agar kalian tidak meremehkan', 52, '#cbd5e1'], [71.0, 'nikmat Allah.”', 62, '#fde047']].forEach(([at, s, size, c], i) => {
      const k = easeInOutCubic(progress(t, at, at + 0.6)); ctx.globalAlpha = k; txt(s, 540, 330 + i * 108 + (1 - k) * 28, size, c, 800, 'center', 870); ctx.globalAlpha = 1;
    });
    txt('HR. Muslim no. 2963', 540, 1215, 32, '#d4af37', 600);
  }],
  [73.15, (t) => { // pulang, semua ketiduran
    kontrakan(true);
    man(t, 280, 1150, 0.72, 'smile', true); child(t, 560, 1070, 0.58);
    meja(1120, '#451a03'); martabak(560, 1110, 0.8);
    const k = easeInOutCubic(progress(t, 73.3, 75));
    woman(t, lerp(1300, 915, k), 1340, 0.66, DEWI, { mood: 'cry', tears: t > 75.5, flip: -1 });
    txt('z z z', 400, 520 + Math.sin(t * 2) * 25, 70, '#e2e8f0', 800);
    bubble(t, 75.8, 'Mereka nungguin aku...', 620, 225, 670);
  }],
  [78.55, (t) => { // gambar anak
    sky('#78350f', '#451a03');
    const k = easeInOutCubic(progress(t, 78.6, 80.2));
    kertas(540, 750, lerp(0.55, 1.06, k), lerp(-0.25, -0.03, k));
  }],
  [84.55, (t) => { // penutup: makan martabak bertiga
    sky('#fef3c7', '#fdba74'); floorTiles(1130, '#e7e5e4', '#d6d3d1');
    man(t, 220, 1150, 0.68); woman(t, 860, 1150, 0.68, DEWI, { mood: 'smile', tears: t < 89 }); childSenyum(t, 540, 1080, 0.6);
    meja(1120); martabak(540, 1110, 0.8);
    const line = (at, s, y, c) => { const q = easeInOutCubic(progress(t, at, at + 0.7)); ctx.globalAlpha = q; txt(s, 540, y + (1 - q) * 25, 50, c, 800, 'center', 980); ctx.globalAlpha = 1; };
    box(55, 190, 970, 320, 55, 'rgba(15,23,42,0.84)');
    line(84.9, 'Bisa jadi, hidup yang kamu', 265, '#fff'); line(85.9, 'keluhkan hari ini,', 330, '#fff');
    line(90.2, 'adalah hidup yang sedang', 395, '#fde047'); line(91.3, 'orang lain minta dalam doanya.', 460, '#fde047');
  }],
];

function childSenyum(t, x, y, s) {
  child(t, x, y, s);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ell(0, -322, 55, 32, SKIN);
  ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(0, -345, 36, 0.6, Math.PI - 0.6); ctx.stroke();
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
const vo = new Audio('/assets/audio/kok-hidup-dia-voiceover.mp3');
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
const EVENTS = [[0.2, soft], [4, pop], [6.3, pop], [8.3, pop], [10.3, low], [13.5, pop], [15.5, low], [18.9, pop], [20.9, low], [26.5, ding], [30.3, pop], [31.9, pop],
  [33.9, low], [35.6, low], [41.4, pop], [44.1, soft], [48.9, low], [55.6, ding], [57.8, ding], [61.2, ding], [64.5, soft], [75.8, soft], [79, ding], [84.9, soft], [90.2, ding]];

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
  const mime = recMime(true), name = 'kok-hidup-dia-enak-terus.' + REC_EXT, chunks = [];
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

import { makeTokoh } from '/src/engine/characters2d.js';
import { drawSubtitles } from '/src/engine/subtitle.js';
import { drawRoundedRect as rr } from '/src/engine/shapes.js';
import { clamp, easeInOutCubic, lerp, progress } from '/src/engine/math.js';
import { startRecordProgress, recMime, REC_EXT } from '/src/engine/recordProgress.js';
import { KUCING_SUBTITLES as SUBS } from '/src/scenes/kucingSubtitles.js';

const $ = (id) => document.getElementById(id);
const W = 1080, H = 1920, DURATION = 71.8;
// Peta [waktu audio, waktu adegan]; agar tiap kalimat adegan jatuh tepat saat diucapkan.
const WARP = [[0, 0], [0.04, 0.3], [7.78, 5.5], [8.36, 5.8], [12.74, 10.5], [13.42, 10.8], [18.46, 16.5], [19.06, 16.8], [24.7, 22.5], [25.28, 22.8], [33, 29], [33.52, 29.3], [41.64, 36.5], [42.32, 36.8], [47.08, 42.5], [47.82, 42.8], [51.02, 47.5], [51.56, 47.8], [56.06, 53], [56.66, 53.3], [60.5, 58.5], [61, 58.8], [64.58, 63.5], [65.26, 63.8], [67.48, 68.5], [68.02, 68.8], [71.71, 74], [71.8, 75.5]];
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
// ===== Gaya CUTOUT (kain flanel / kertas gunting): tanpa garis tepi, bayangan tipis antar lapisan, tekstur felt =====
const lerpC = (a, b, k) => a + (b - a) * clamp(k, 0, 1);
const SK = '#f9caa0', SK2 = '#eeb088', HAIR = '#4b2e22';
const ln = (d, c, w) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(new Path2D(d)); };
const pf = (d, c) => { ctx.fillStyle = c; ctx.fill(new Path2D(d)); };
const lbl = (t, at, s, y = 235) => { const k = easeInOutCubic(progress(t, at, at + 0.5)); if (k <= 0) return; ctx.globalAlpha = k; box(130, y - 55, 820, 110, 55, '#fff3d6'); txt(s, 540, y + 2, 44, '#5b3416', 800, 'center', 760); ctx.globalAlpha = 1; };
function sil(x, y, s, c) { ell(x, y - 150 * s, 95 * s, 150 * s, c); ell(x, y - 380 * s, 70 * s, 72 * s, c); }
function awan(x, y, s) { ell(x, y, 110 * s, 52 * s, '#fff7e6'); ell(x - 70 * s, y - 20 * s, 60 * s, 50 * s, '#fff7e6'); ell(x + 30 * s, y - 40 * s, 70 * s, 58 * s, '#fff7e6'); }
function semak(x, y, s, c = '#4f9a4f') { ell(x, y, 150 * s, 90 * s, c); ell(x - 90 * s, y + 20 * s, 90 * s, 62 * s, '#5aa55a'); ell(x + 100 * s, y + 18 * s, 100 * s, 66 * s, '#46894a'); }
function pohon(x, y, s) { box(x - 22 * s, y - 360 * s, 44 * s, 360 * s, 14 * s, '#c8873f'); ctx.save(); ctx.translate(x, y - 250 * s); ctx.rotate(-0.6); box(-12 * s, -150 * s, 24 * s, 160 * s, 10 * s, '#c8873f'); ctx.restore(); ell(x, y - 480 * s, 190 * s, 170 * s, '#4f9a4f'); ell(x - 130 * s, y - 400 * s, 110 * s, 95 * s, '#5aa55a'); ell(x + 120 * s, y - 420 * s, 120 * s, 100 * s, '#46894a'); }

// ---------- kertas berlapis ----------
function rnd(i) { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
function lapis(pts, c, up = true) {
  ctx.save(); ctx.shadowColor = 'rgba(60,35,10,0.4)'; ctx.shadowBlur = 16; ctx.shadowOffsetX = 0; ctx.shadowOffsetY = up ? -9 : 9;
  ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); ctx.restore();
}
function bukit(y, amp, f, ph, c) { const pts = []; for (let x = 0; x <= W; x += 20) pts.push([x, y - amp * (0.55 + 0.45 * Math.sin(x * f + ph)) - amp * 0.35 * Math.sin(x * f * 2.3 + ph * 1.7)]); lapis(pts, c); }
function rumput(y, c, tinggi = 90, ph = 0) { const pts = [[0, y]]; for (let x = 0; x < W + 30; x += 26) { const h = tinggi * (0.55 + 0.45 * rnd(x + ph)); pts.push([x, y], [x + 6 + rnd(x * 3 + ph) * 10, y - h], [x + 24, y]); } lapis(pts, c); }
function sobek(y, c, amp = 14, ph = 0) {
  ctx.save(); ctx.shadowColor = 'rgba(40,25,10,0.45)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 8; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W, 0);
  for (let x = W; x >= 0; x -= 18) ctx.lineTo(x, y + (rnd(x + ph) - 0.5) * amp * 2 + Math.sin(x * 0.01 + ph) * amp);
  ctx.closePath(); ctx.fillStyle = c; ctx.fill(); ctx.restore();
}
function awanK(x, y, s) { [[0, 0, 120, '#e2e0da'], [-90, 30, 80, '#eae8e2'], [95, 25, 85, '#e7e5df'], [-20, -35, 95, '#f3f2ee'], [55, -15, 70, '#faf9f6']].forEach(([dx, dy, r, c]) => { ctx.save(); ctx.shadowColor = 'rgba(80,50,20,0.32)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 8; ell(x + dx * s, y + dy * s, r * s, r * s * 0.92, c); ctx.restore(); }); }

// ---------- tokoh cutout ----------
function wajahC(t, cy, mood, seed) {
  const blink = (t + seed) % 3.8 < 0.12 || mood === 'sleep', sad = mood === 'sad', wow = mood === 'wow';
  ell(0, cy, 168, 152, SK);
  ell(-96, cy + 40, 30, 22, 'rgba(250,180,80,0.7)'); ell(96, cy + 40, 30, 22, 'rgba(250,180,80,0.7)');
  [-52, 52].forEach((ex, i) => {
    if (blink) ln(`M${ex - 18} ${cy + 6} Q${ex} ${cy + 22} ${ex + 18} ${cy + 6}`, '#2a1c16', 8);
    else { ell(ex, cy + 4, wow ? 17 : 13, wow ? 23 : 19, '#2a1c16'); ell(ex + 4, cy - 3, 5, 5, '#fff'); }
    const d = sad ? (i ? -14 : 14) : wow ? -8 : 0;
    ln(`M${ex - 24} ${cy - 36 + d} Q${ex} ${cy - 50 - (wow ? 8 : 0)} ${ex + 24} ${cy - 38 - d}`, '#3b2418', 7);
  });
  ell(0, cy + 30, 7, 5, SK2);
  if (mood === 'smile' || mood === 'happy' || mood === 'talk') {
    const o = mood === 'happy' ? 48 : 34; pf(`M-36 ${cy + 52} Q0 ${cy + 52 + o * 1.5} 36 ${cy + 52} Z`, '#d9534f'); ell(0, cy + 52 + o * 0.95, 17, 9, '#f08a8a');
  } else if (sad) ln(`M-26 ${cy + 80} Q0 ${cy + 58} 26 ${cy + 80}`, '#7a3b2e', 8);
  else if (wow) ell(0, cy + 72, 16, 22, '#d9534f');
  else ln(`M-24 ${cy + 70} L24 ${cy + 70}`, '#7a3b2e', 8);
}
function kaki(lx, d, lift, sepatuC) {
  box(lx - 24, -200, 48, 90, 16, SK); box(lx - 26, -118 - lift, 52, 74, 16, '#f5ecd9');
  ell(lx + d * 10, -34 - lift, 58, 36, sepatuC); box(lx - 44 + d * 10, -34 - lift, 100, 16, 8, 'rgba(60,35,15,0.25)');
}
function omar(t, x, y, s, o = {}) {
  const { mood = 'smile', flip = 1, walk = 0, hand = null } = o;
  const ph = t * 8, sw = walk ? Math.sin(ph) * 36 : 0, bob = walk ? Math.abs(Math.cos(ph)) * -9 : 0;
  ctx.save(); ctx.translate(x, y + bob); ctx.scale(s * flip, s);
  ell(0, -bob + 10, 160, 22, 'rgba(60,40,20,0.2)');
  box(-130, -400, 260, 210, 64, '#7d8450');
  [-1, 1].forEach((d) => { const lift = walk ? Math.max(0, Math.sin(ph) * d) * 22 : 0; kaki(d * 52 + sw * d, d, lift, '#9a5a2c'); });
  box(-104, -250, 208, 118, 38, '#7a4a2b'); box(-4, -226, 8, 95, 4, 'rgba(40,20,5,0.25)');
  box(-94, -420, 188, 215, 62, '#f1e6cf'); box(-6, -415, 12, 90, 5, '#e2d3b3'); ell(0, -372, 7, 7, '#c9b48a'); ell(0, -330, 7, 7, '#c9b48a');
  pf('M-52 -418 Q0 -380 52 -418 L40 -440 L-40 -440 Z', '#e8dcc0');
  box(-92, -418, 32, 175, 14, '#7d8450'); box(60, -418, 32, 175, 14, '#7d8450');
  const arm = (sx, hx, hy) => { ln(`M${sx} -385 Q${(sx + hx) / 2 + sx * 0.25} ${(-385 + hy) / 2 + 20} ${hx} ${hy}`, '#f1e6cf', 62); ell(hx, hy + 8, 33, 31, SK); };
  arm(-98, -92, -272); if (hand) arm(98, hand[0], hand[1]); else arm(98, 92, -272);
  ell(-166, -560, 28, 38, SK2); ell(166, -560, 28, 38, SK2);
  ell(0, -610, 196, 175, HAIR); ell(-150, -640, 70, 90, '#5a392b');
  wajahC(t, -560, mood, x * 0.01);
  pf('M-185 -545 C-225 -770 -60 -840 20 -805 C140 -840 235 -750 188 -545 C172 -615 142 -645 112 -625 C85 -680 30 -652 5 -670 C-25 -640 -98 -668 -185 -545 Z', HAIR);
  pf('M-20 -800 C-45 -865 15 -880 52 -840 C26 -828 4 -814 -20 -800 Z', HAIR);
  ctx.restore();
}
function wanita(t, x, y, s, o = {}) {
  const { mood = 'smile', flip = 1, walk = 0, pray = false } = o;
  const ph = t * 8, sw = walk ? Math.sin(ph) * 30 : 0, bob = walk ? Math.abs(Math.cos(ph)) * -9 : 0;
  ctx.save(); ctx.translate(x, y + bob); ctx.scale(s * flip, s);
  ell(0, -bob + 10, 150, 22, 'rgba(60,40,20,0.2)');
  [-1, 1].forEach((d) => { const lift = walk ? Math.max(0, Math.sin(ph) * d) * 20 : 0; kaki(d * 48 + sw * d, d, lift, '#9a5a2c'); });
  pf('M-125 -240 L125 -240 L150 -130 L-150 -130 Z', '#3f8f8a');
  pf('M-110 -410 C-165 -340 -165 -260 -140 -190 L140 -190 C165 -260 165 -340 110 -410 Z', '#d65a3a');
  ell(0, -418, 40, 24, '#b8402a'); ell(-28, -408, 22, 15, '#c24a30'); ell(28, -408, 22, 15, '#c24a30');
  if (pray) { ell(-20, -300, 34, 52, SK, 0.35); ell(20, -300, 34, 52, SK, -0.35); }
  else { [-1, 1].forEach((d) => { ln(`M${d * 110} -380 Q${d * 145} -300 ${d * 124} -250`, '#d65a3a', 54); ell(d * 124, -240, 31, 29, SK); }); }
  pf('M-205 -560 C-225 -420 -200 -355 -150 -345 L150 -345 C200 -355 225 -420 205 -560 Z', '#2a1c1c');
  ell(-166, -560, 28, 38, SK2); ell(166, -560, 28, 38, SK2);
  wajahC(t, -560, mood, x * 0.01);
  pf('M-195 -545 C-225 -770 -60 -850 0 -830 C70 -850 235 -770 195 -545 C176 -625 130 -650 96 -622 C66 -688 -60 -688 -92 -622 C-126 -650 -176 -625 -195 -545 Z', '#2a1c1c');
  ln('M-120 -700 C-80 -760 -20 -775 40 -770', '#4a3634', 12);
  [0, 1, 2, 3, 4].forEach((i) => ell(150 + Math.cos(i * 1.256) * 26, -700 + Math.sin(i * 1.256) * 26, 24, 24, '#fff7e6')); ell(150, -700, 16, 16, '#f2a03d');
  ctx.restore();
}

// ---------- anjing cutout ----------
function anjing(t, x, y, s, st = 'haus', flip = 1) {
  const pant = Math.abs(Math.sin(t * 12)), lemas = st === 'lemas', kurus = st === 'haus' || lemas;
  const wag = Math.sin(t * (st === 'minum' || st === 'senang' ? 20 : 3));
  const bh = lemas ? 100 : 175, ry = kurus ? 62 : 78;
  const hx = lemas ? 190 : st === 'minum' ? 205 : 165;
  const hy = lemas ? -66 : st === 'minum' ? -80 : st === 'haus' ? -bh + 12 : -bh - 28;
  const fur = '#c58b52', dark = '#94602f', light = '#efd6aa';
  ctx.save(); ctx.translate(x, y); ctx.scale(s * flip, s);
  ell(0, 8, 205, 22, 'rgba(60,40,20,0.18)');
  const leg = (lx, col) => {
    if (lemas) { ell(lx + (lx > 0 ? 55 : 0), lx > 0 ? -22 : -36, lx > 0 ? 80 : 52, lx > 0 ? 24 : 38, col); return; }
    box(lx - 19, -bh + 30, 38, bh - 30, 17, col); ell(lx + 8, -9, 32, 16, light);
  };
  leg(-78, dark); leg(112, dark);
  ctx.save(); ctx.translate(-150, -bh - 8); ctx.rotate(lemas ? 0.9 : kurus ? -0.25 + wag * 0.05 : -0.9 + wag * 0.35); ell(-6, -52, 17, 58, fur); ctx.restore();
  ell(0, -bh, 168, ry, fur); ell(0, -bh + ry * 0.45, 130, ry * 0.4, light);
  if (kurus) { ctx.strokeStyle = 'rgba(100,60,25,0.4)'; ctx.lineWidth = 5; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(-70 + i * 42, -bh - 6, 38, 0.4, 2.2); ctx.stroke(); } }
  leg(-118, fur); leg(76, fur);
  ell(hx - 75, (-bh + hy) / 2 + 8, 72, 62, fur);
  ctx.save(); ctx.translate(hx - 30, hy - 36); ctx.rotate(0.3 + wag * 0.05); ell(0, 24, 25, 46, dark); ctx.restore();
  ell(hx, hy, 64, 58, fur); ell(hx + 60, hy + 16, 50, 32, light); ell(hx + 102, hy + 6, 15, 12, '#2a1c16');
  if (kurus) { ln(`M${hx + 2} ${hy - 14} Q${hx + 16} ${hy - 4} ${hx + 30} ${hy - 14}`, '#2a1c16', 7); ln(`M${hx - 4} ${hy - 34} L${hx + 28} ${hy - 30}`, '#2a1c16', 7); }
  else { ell(hx + 16, hy - 14, 10, 13, '#2a1c16'); ell(hx + 19, hy - 18, 4, 4, '#fff'); }
  const len = st === 'haus' ? 40 + 30 * pant : lemas ? 34 + 12 * pant : st === 'minum' ? 20 + 18 * Math.abs(Math.sin(t * 14)) : 16;
  ell(hx + 78, hy + 44 + len * 0.45, 14, len * 0.6 + 6, '#f27a9a');
  if (kurus) for (let i = 0; i < 2; i++) { const u = (t * 0.9 + i * 0.5) % 1; ctx.globalAlpha = 1 - u; ell(hx - 40 + i * 70, hy - 85 + u * 60, 9, 13, '#7dd3fc'); ctx.globalAlpha = 1; }
  ctx.restore();
}

// ---------- latar cutout ----------
function gurun(t) {
  const g = ctx.createLinearGradient(0, 0, 0, 1100); g.addColorStop(0, '#f1b064'); g.addColorStop(1, '#fde7b8'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.shadowColor = 'rgba(160,90,10,0.35)'; ctx.shadowBlur = 40; ell(820, 440, 150, 150, '#fff0c4'); ctx.restore(); ell(820, 440, 104, 104, '#fff8dc');
  awanK(230 + Math.sin(t * 0.2) * 25, 340, 0.9); awanK(800 + Math.sin(t * 0.17) * 30, 200, 0.7);
  bukit(1010, 130, 0.006, 0.5, '#d9a35f'); bukit(1090, 120, 0.0075, 2.1, '#e3b673'); bukit(1190, 90, 0.009, 4.0, '#ecc78c');
  lapis([[0, 1270], [W, 1250]], '#f0d29a'); lapis([[0, 1580], [W, 1550]], '#e6c283');
  rumput(1870, '#b3a24f', 110, 1); rumput(1930, '#8f9a47', 90, 7);
  sobek(95, '#c9a77a', 10, 5); sobek(58, '#8a6a4a', 8, 1);
}
function sumur(x, y, s, openFn) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  box(-215, -500, 28, 320, 8, '#a9692f'); box(187, -500, 28, 320, 8, '#a9692f'); box(-240, -520, 480, 34, 14, '#c8873f');
  ln('M0 -486 L0 -380', '#8a6a3a', 8); ell(0, -372, 13, 13, '#6b7280');
  box(-175, -195, 350, 195, 26, '#b9b2a6');
  ctx.save(); rr(ctx, -175, -195, 350, 195, 26); ctx.clip();
  for (let r = 0; r < 4; r++) { box(-175, -150 + r * 45, 350, 4, 2, 'rgba(90,80,70,0.3)'); for (let c = 0; c < 6; c++) box(-150 + c * 62 + (r % 2) * 31, -150 + r * 45, 4, 45, 2, 'rgba(90,80,70,0.3)'); }
  ctx.restore();
  ell(0, -195, 190, 50, '#d9d3c7'); ell(0, -193, 150, 33, '#3d3a36'); ell(0, -186, 140, 24, 'rgba(70,170,220,0.7)');
  if (openFn) openFn();
  ctx.restore();
}
function sepatu(x, y, s, rot = 0, water = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  const p = new Path2D('M-42 -88 L18 -88 L22 -22 L78 -4 Q92 4 88 26 L-46 26 Q-52 26 -50 12 Z');
  ctx.fillStyle = '#9a5a2c'; ctx.fill(p);
  box(-52, 20, 144, 18, 8, '#6b3b18');
  if (water > 0) { ctx.save(); ctx.clip(p); ctx.fillStyle = '#46aadc'; ctx.fillRect(-60, -88 + (1 - water) * 70, 160, 120); ctx.restore(); }
  ctx.restore();
}
function wadah(x, y, s, lvl) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ell(0, 6, 120, 16, 'rgba(60,40,20,0.18)');
  pf('M-110 -70 L110 -70 L85 0 L-85 0 Z', '#e0674f');
  if (lvl > 0) { const h = 56 * lvl; pf(`M${-100 + 8 * (1 - lvl)} ${-h - 4} L${100 - 8 * (1 - lvl)} ${-h - 4} L85 -4 L-85 -4 Z`, '#46aadc'); }
  ctx.restore();
}
function botol(x, y, s, rot, water) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  const p = new Path2D('M-34 -150 L34 -150 L34 -40 Q34 -20 14 -14 L14 8 L-14 8 L-14 -14 Q-34 -20 -34 -40 Z');
  ctx.fillStyle = 'rgba(226,243,252,0.9)'; ctx.fill(p);
  ctx.save(); ctx.clip(p); ctx.fillStyle = '#46aadc'; ctx.fillRect(-40, -150 + (1 - water) * 120, 80, 170); ctx.restore();
  box(-17, 6, 34, 18, 6, '#2c5fa8');
  ctx.restore();
}
function mobilC(x, y, sk, c) {
  ctx.save(); ctx.translate(x, y); ctx.scale(sk, sk);
  box(-330, -240, 660, 170, 60, c); box(-190, -390, 400, 190, 70, c); box(-150, -365, 150, 140, 30, '#d3ecf7'); box(20, -365, 150, 140, 30, '#d3ecf7');
  [-190, 190].forEach((d) => { ell(d, -70, 70, 70, '#4a4a4a'); ell(d, -70, 32, 32, '#e5e0d3'); }); ell(310, -170, 20, 28, '#fbe08a');
  ctx.restore();
}
function parkiran(t) {
  const g = ctx.createLinearGradient(0, 0, 0, 1100); g.addColorStop(0, '#bfe0ee'); g.addColorStop(1, '#fdf0cf'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.shadowColor = 'rgba(200,150,20,0.35)'; ctx.shadowBlur = 40; ell(870, 330, 110, 110, '#fde9a0'); ctx.restore(); ell(870, 330, 80, 80, '#fff3c0');
  awanK(240, 300, 0.8);
  bukit(640, 90, 0.005, 1, '#b9cbd3');
  ctx.save(); ctx.shadowColor = 'rgba(60,35,10,0.35)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = -8; rect(0, 600, W, 480, '#eadfc8'); ctx.restore(); rect(0, 580, W, 34, '#c7b894');
  for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) { box(60 + c * 200, 650 + r * 130, 120, 80, 14, '#7fa9c4'); box(66 + c * 200, 660 + r * 130, 108, 66, 10, '#a8cde3'); }
  semak(120, 1085, 0.8); semak(960, 1095, 0.7, '#4f8f4c');
  lapis([[0, 1105], [W, 1105]], '#cdbfa6');
  for (let i = 0; i < 6; i++) box(30 + i * 190, 1200, 14, 230, 6, '#fff7e6');
  mobilC(190, 1250, 0.62, '#d9604c'); mobilC(930, 1250, 0.62, '#4a82c2');
  rumput(1880, '#6a9f58', 90, 3);
}
const HAD = (lines, foot) => (t) => {
  rect(0, 0, W, H, '#1f4d3a');
  for (let i = 0; i < 24; i++) ell((i * 263) % W, (i * 419) % 1500, 14, 14, `rgba(255,243,214,${0.08 + 0.06 * Math.sin(t * 1.5 + i)})`);
  box(60, 240, 960, 820, 60, '#2f6b4f');
  ctx.save(); ctx.setLineDash([22, 16]); ctx.strokeStyle = '#ffe9b0'; ctx.lineWidth = 6; rr(ctx, 84, 264, 912, 772, 46); ctx.stroke(); ctx.restore();
  lines.forEach(([at, s, size, c, y]) => { const k = easeInOutCubic(progress(t, at, at + 0.6)); ctx.globalAlpha = k; txt(s, 540, y + (1 - k) * 28, size, c, 800, 'center', 860); ctx.globalAlpha = 1; });
  foot.forEach(([at, s, y]) => { const k = progress(t, at, at + 0.6); ctx.globalAlpha = k; txt(s, 540, y, 30, '#ffd36a', 700); ctx.globalAlpha = 1; });
};

// ---------- kucing & set baru ----------
function kepalaK(cx, cy, mood, t, mew) {
  const fur = '#e0954a', dk = '#b86a2a', cr = '#f6e0bd';
  pf(`M${cx - 64} ${cy - 28} L${cx - 54} ${cy - 106} L${cx - 10} ${cy - 56} Z`, fur); pf(`M${cx + 64} ${cy - 28} L${cx + 54} ${cy - 106} L${cx + 10} ${cy - 56} Z`, fur);
  pf(`M${cx - 52} ${cy - 50} L${cx - 48} ${cy - 88} L${cx - 24} ${cy - 60} Z`, '#f2a8a0'); pf(`M${cx + 52} ${cy - 50} L${cx + 48} ${cy - 88} L${cx + 24} ${cy - 60} Z`, '#f2a8a0');
  ell(cx, cy, 76, 64, fur); ell(cx, cy + 20, 36, 25, cr);
  [-16, 0, 16].forEach((d) => ln(`M${cx + d} ${cy - 62} L${cx + d} ${cy - 40}`, dk, 7));
  const blink = (t % 3.6) < 0.12 || mood === 'senang';
  [-1, 1].forEach((d) => {
    if (blink) ln(`M${cx + d * 26 - 12} ${cy - 6} Q${cx + d * 26} ${cy - 18} ${cx + d * 26 + 12} ${cy - 6}`, '#2a1c16', 7);
    else { ell(cx + d * 26, cy - 8, 12, 17, '#2a1c16'); ell(cx + d * 26 + 3, cy - 14, 4.5, 4.5, '#fff'); }
    if (mood === 'sedih') ln(`M${cx + d * 26 - 14} ${cy - 30 + d * 6} L${cx + d * 26 + 14} ${cy - 30 - d * 6}`, '#7a4a20', 6);
  });
  pf(`M${cx - 9} ${cy + 8} L${cx + 9} ${cy + 8} L${cx} ${cy + 20} Z`, '#f08a8a');
  if (mew) ell(cx, cy + 38, 11, 9 + 8 * Math.abs(Math.sin(t * 9)), '#d9534f'); else ln(`M${cx - 14} ${cy + 30} Q${cx - 7} ${cy + 40} ${cx} ${cy + 30} Q${cx + 7} ${cy + 40} ${cx + 14} ${cy + 30}`, '#7a3b2e', 5);
  [-1, 1].forEach((d) => { ln(`M${cx + d * 40} ${cy + 18} L${cx + d * 96} ${cy + 8}`, 'rgba(255,255,255,0.85)', 4); ln(`M${cx + d * 40} ${cy + 26} L${cx + d * 96} ${cy + 32}`, 'rgba(255,255,255,0.85)', 4); });
}
function kucing(t, x, y, s, st = 'duduk', flip = 1) {
  const fur = '#e0954a', dk = '#b86a2a', cr = '#f6e0bd', thin = st === 'duduk' || st === 'lemas' || st === 'kurus';
  ctx.save(); ctx.translate(x, y); ctx.scale(s * flip, s);
  ell(0, 8, 150, 18, 'rgba(60,40,20,0.18)');
  if (st === 'duduk') {
    ln('M64 -22 C150 -10 150 -120 92 -150', fur, 32);
    ell(0, -105, 70, 104, fur); ell(8, -92, 42, 78, cr);
    [-60, -30].forEach((d) => ln(`M-68 ${d - 70} L-40 ${d - 66}`, dk, 7));
    ell(-26, -14, 30, 18, cr); ell(32, -14, 30, 18, cr);
    kepalaK(0, -236, 'sedih', t, true);
  } else if (st === 'lemas') {
    ln('M-120 -40 C-190 -30 -200 -10 -215 -26', fur, 28);
    ell(0, -52, 138, 48, fur); ell(0, -36, 100, 26, cr);
    ell(120, -14, 34, 17, cr); ell(70, -12, 30, 16, cr);
    kepalaK(150, -58, 'sedih', t, false);
  } else {
    const bh = thin ? 108 : 122, wag = Math.sin(t * 8);
    [-96, 76].forEach((lx) => box(lx - 12, -bh + 20, 26, bh - 20, 12, dk));
    if (st === 'senang') ln(`M-118 ${-bh} C-170 ${-bh - 30} -150 ${-bh - 140} ${-120 + wag * 14} ${-bh - 190}`, fur, 30); else ln(`M-118 ${-bh + 6} C-190 ${-bh - 10} -200 ${-bh - 90} -160 ${-bh - 130}`, fur, 28);
    ell(0, -bh, 128, thin ? 50 : 64, fur); ell(0, -bh + 18, 98, thin ? 22 : 32, cr);
    if (thin) { ctx.strokeStyle = 'rgba(120,70,25,0.4)'; ctx.lineWidth = 5; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(-50 + i * 34, -bh - 4, 28, 0.5, 2.3); ctx.stroke(); } }
    [-62, 106].forEach((lx) => { box(lx - 13, -bh + 20, 28, bh - 20, 12, fur); ell(lx + 6, -8, 24, 14, cr); });
    kepalaK(st === 'makan' ? 160 : 150, st === 'makan' ? -62 : -bh - 52, st === 'senang' ? 'senang' : 'sedih', t, false);
  }
  ctx.restore();
}
function penjaga(t, x, y, s, flip = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * flip, s);
  ell(0, 10, 140, 20, 'rgba(60,40,20,0.2)');
  box(-70, -140, 52, 140, 18, '#3d4a63'); box(18, -140, 52, 140, 18, '#3d4a63'); ell(-48, -12, 50, 28, '#2f2a28'); ell(46, -12, 50, 28, '#2f2a28');
  box(-105, -430, 210, 310, 70, '#4a6fa5'); box(-8, -420, 16, 280, 6, '#3b5a8a');
  ell(-110, -270, 30, 70, '#4a6fa5', 0.2); ell(110, -270, 30, 70, '#4a6fa5', -0.2); ell(-126, -200, 30, 28, SK); ell(126, -200, 30, 28, SK);
  ell(0, -540, 118, 108, SK); ell(-40, -545, 10, 14, '#2a1c16'); ell(40, -545, 10, 14, '#2a1c16'); ln('M-30 -500 Q0 -480 30 -500', '#7a3b2e', 7);
  pf('M-120 -575 C-110 -660 110 -660 120 -575 Z', '#2f4a6d'); box(-130, -588, 260, 26, 12, '#2f4a6d');
  ln('M-40 -515 Q0 -530 40 -515', '#3b2418', 8);
  ctx.restore();
}
function ruko(t, k = 0) { // k: 0 tertutup .. 1 terbuka penuh
  const g = ctx.createLinearGradient(0, 0, 0, 1100); g.addColorStop(0, '#bfe0ee'); g.addColorStop(1, '#fdf0cf'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.shadowColor = 'rgba(200,150,20,0.35)'; ctx.shadowBlur = 40; ell(180, 300, 100, 100, '#fde9a0'); ctx.restore(); ell(180, 300, 74, 74, '#fff3c0');
  awanK(760 + Math.sin(t * 0.2) * 20, 250, 0.8);
  bukit(900, 90, 0.005, 1, '#b9cbd3');
  box(330, 520, 700, 800, 24, '#dac9a8'); rect(300, 500, 760, 54, '#a8553d'); box(470, 590, 420, 90, 18, '#fff3d6'); txt('GUDANG', 680, 636, 62, '#8a3b22', 900);
  box(450, 730, 460, 590, 12, '#2b2420');
  ctx.save(); ctx.beginPath(); ctx.rect(450, 730, 460, 590); ctx.clip();
  const sy = 730 - k * 580;
  rect(450, sy, 460, 590, '#8c97a3'); for (let i = 0; i < 14; i++) rect(450, sy + i * 42 + 38, 460, 5, '#6f7a86');
  ctx.restore();
  if (k < 0.05) { box(660, 1230, 40, 50, 10, '#e5b73c'); ctx.strokeStyle = '#a07a1c'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(680, 1230, 18, Math.PI, 0); ctx.stroke(); }
  box(450, 1310, 460, 14, 4, '#bfb39a');
  lapis([[0, 1325], [W, 1325]], '#cdbfa6'); rumput(1880, '#6a9f58', 90, 3);
}
function ruangan(t, hariK) { // dinding kamar kurung + jendela siang/malam
  rect(0, 0, W, H, '#d8c3a0'); rect(0, 0, W, 90, '#c2a97f');
  const tt = (hariK * 1) % 1, day = tt < 0.5, skyC = day ? '#9fd3ee' : '#262c58';
  box(70, 330, 300, 380, 24, '#8a5a2b'); box(88, 348, 264, 344, 14, skyC);
  if (day) ell(130 + 180 * (tt * 2), 470, 40, 40, '#fde68a'); else { ell(130 + 180 * ((tt - 0.5) * 2), 470, 36, 36, '#fdf2b0'); ell(143 + 180 * ((tt - 0.5) * 2), 462, 30, 30, skyC); }
  rect(88, 520, 264, 10, '#8a5a2b'); rect(210, 348, 10, 344, '#8a5a2b');
  lapis([[0, 1230], [W, 1230]], '#b99a6e'); rect(0, 1215, W, 20, '#a58557');
  box(700, 640, 300, 40, 12, '#8a5a2b'); box(740, 560, 70, 80, 10, '#c9786a'); box(850, 580, 90, 60, 10, '#7aa37a');
}
function kandang(x, y, s, open = 0) {
  return () => { // gambar jeruji depan (dipanggil setelah kucing)
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    box(-190, -380, 380, 22, 8, '#6f7a86'); box(-190, -22, 380, 22, 8, '#6f7a86');
    for (let i = 0; i < 7; i++) box(-176 + i * 58, -378, 12, 360, 5, '#8a95a1');
    box(-190, -380, 22, 380, 8, '#6f7a86'); box(168, -380, 22, 380, 8, '#6f7a86');
    if (!open) { box(150, -210, 44, 56, 10, '#e5b73c'); ctx.strokeStyle = '#a07a1c'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(172, -210, 16, Math.PI, 0); ctx.stroke(); }
    ctx.restore();
  };
}
function piring(x, y, s, lvl) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ell(0, 6, 120, 16, 'rgba(60,40,20,0.18)');
  pf('M-110 -60 L110 -60 L85 0 L-85 0 Z', '#4d8fd0');
  if (lvl > 0) { for (let i = 0; i < 14; i++) ell(-80 + (i * 37) % 160, -62 - ((i * 13) % 14) * lvl, 13, 10, i % 2 ? '#a0612b' : '#c58542'); }
  ctx.restore();
}
function kantong(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); pf('M-50 0 L50 0 L40 -90 L-40 -90 Z', '#fff7e6'); ln('M-24 -90 Q-24 -130 0 -130 Q24 -130 24 -90', '#e8dcc0', 8); txt('🐟', 0, -44, 44, '#fff'); ctx.restore(); }

const SCENES = [
  [0, (t) => { // gudang tertutup, suara mengeong
    ruko(t, 0);
    const u = t - 0, ox = lerpC(-100, 220, easeInOutCubic(clamp(u / 3, 0, 1)));
    omar(t, ox, 1430, 0.85, { mood: u > 3.2 ? 'wow' : 'smile', walk: u < 3 ? 1 : 0 });
    bubble(t, 3.4, 'Meong... meong...', 690, 840, 520, '#fff3d6', '#5b3416');
    lbl(t, 0.6, 'Siang hari, di samping gudang ruko');
  }],
  [5.65, (t) => { // Omar teringat hadits
    ruko(t, 0);
    omar(t, 260, 1430, 0.85, { mood: 'wow' });
    bubble(t, 6.0, 'Ada yang terkunci di dalam?', 600, 560, 700, '#fff3d6', '#5b3416');
    const k = progress(t, 8.0, 8.6); ctx.globalAlpha = k; txt('💭', 330, 520, 100, '#fff'); ctx.globalAlpha = 1;
    lbl(t, 8.3, 'Dia teringat sebuah hadits');
  }],
  [10.65, HAD([[10.9, 'Rasulullah ﷺ bersabda:', 44, '#ffe9b0', 420], [11.7, 'Seorang wanita disiksa', 62, '#fff3d6', 560], [12.7, 'karena seekor kucing', 62, '#fff3d6', 650], [14.0, 'yang ia kurung', 70, '#ffd36a', 770]], [[15.0, 'HR. Bukhari no. 3482 / Muslim no. 2242', 930]])],
  [16.65, (t) => { // mengunci kucing
    ruangan(t, 0.1);
    kucing(t, 700, 1355, 0.9, 'duduk', 1); kandang(700, 1390, 1)();
    wanita(t, 230, 1410, 0.78, { mood: 'flat', flip: 1 });
    const kk = progress(t, 17.6, 18.2); if (kk > 0) { ctx.globalAlpha = kk; txt('🔒', 470, 1050 - kk * 30, 90, '#fff'); ctx.globalAlpha = 1; }
    bubble(t, 19.0, 'Meong... meong...', 640, 800, 520, '#fff3d6', '#5b3416');
    lbl(t, 17.0, 'Kucing itu dikurung di dalam kandang');
  }],
  [22.65, (t) => { // hari berganti hari
    const u = t - 22.65, hari = u * 0.55;
    ruangan(t, hari);
    const lemas = u > 2.5;
    kucing(t, 700, lemas ? 1385 : 1355, 0.9, lemas ? 'lemas' : 'duduk', 1); kandang(700, 1390, 1)();
    piring(520, 1420, 0.55, 0);
    wanita(t, lerpC(230, -200, progress(u, 4.2, 5.8)), 1410, 0.78, { mood: 'flat', flip: -1, walk: u > 4.2 ? 1 : 0 });
    txt('Hari ke-' + (1 + Math.floor(u * 0.9)), 540, 480, 70, '#5b3416', 900);
    lbl(t, 23.2, 'Mangkuknya kosong, kucing makin lemas');
  }],
  [29.15, HAD([[29.7, 'Tidak memberinya makan', 54, '#fff3d6', 440], [31.7, 'Tidak memberinya minum', 54, '#fff3d6', 600], [33.5, 'Tidak melepaskannya', 54, '#fff3d6', 760], [35.0, 'agar bisa makan serangga di bumi', 38, '#ffd36a', 900]], [[35.8, 'HR. Muslim no. 2242', 1000]])],
  [36.65, (t) => { // meredup
    ruangan(t, 0.75);
    kucing(t, 700, 1385, 0.9, 'lemas', 1); kandang(700, 1390, 1)();
    piring(520, 1420, 0.55, 0);
    wanita(t, 160, 1410, 0.78, { mood: 'flat', flip: -1 });
    const k = progress(t, 37.0, 39.5); ctx.fillStyle = `rgba(20,14,10,${0.62 * k})`; ctx.fillRect(0, 0, W, H);
    const k2 = progress(t, 39.0, 39.8); ctx.globalAlpha = k2; txt('Disiksa karena seekor kucing', 540, 520, 54, '#ffe9b0', 800, 'center', 960); ctx.globalAlpha = 1;
  }],
  [42.65, (t) => { // Omar berlari memanggil penjaga
    ruko(t, 0);
    const u = t - 42.65, ox = lerpC(220, 560, easeInOutCubic(clamp(u / 2.2, 0, 1)));
    omar(t, ox, 1430, 0.85, { mood: 'wow', walk: u < 2.2 ? 1 : 0 });
    penjaga(t, 930, 1430, 0.62, -1);
    bubble(t, 43.8, 'Pak! Ada kucing terkunci!', 430, 780, 640, '#fff3d6', '#5b3416'); bubble(t, 45.6, 'Astaga! Ayo dibuka!', 790, 960, 520, '#ffe9b0', '#5b3416');
    lbl(t, 43.0, 'Omar memanggil penjaga ruko');
  }],
  [47.65, (t) => { // pintu dibuka, kucing keluar
    const u = t - 47.65, k = easeInOutCubic(clamp(u / 2.0, 0, 1));
    ruko(t, k);
    omar(t, 200, 1430, 0.85, { mood: 'wow' }); penjaga(t, 960, 1430, 0.62, -1);
    const cx = u > 2.4 ? lerpC(640, 340, clamp((u - 2.4) / 2.6, 0, 1)) : 640;
    if (u > 2.0) kucing(t, cx, 1415, 0.62, 'kurus', -1);
    lbl(t, 48.0, 'Pintu dibuka, kucing kurus keluar');
  }],
  [53.15, (t) => { // makanan dan air
    ruko(t, 1);
    const u = t - 53.15, lv = progress(t, 54.5, 56.5);
    omar(t, 200, 1430, 0.85, { mood: 'smile' }); kantong(400, 1330, 0.9);
    piring(560, 1425, 0.62, 1 - lv * 0.6); wadah(820, 1425, 0.62, 0.9 - lv * 0.4);
    kucing(t, 700, 1420, 0.68, 'makan', -1);
    bubble(t, 54.0, 'Pelan-pelan ya...', 330, 900, 460, '#fff3d6', '#5b3416');
    lbl(t, 53.7, 'Omar membeli makanan dan air');
  }],
  [58.65, (t) => { // kucing mengusap kaki Omar
    ruko(t, 1);
    omar(t, 380, 1430, 0.85, { mood: 'happy' });
    const sw = Math.sin(t * 3) * 40; kucing(t, 600 + sw, 1420, 0.68, 'senang', sw > 0 ? 1 : -1);
    for (let i = 0; i < 3; i++) { const k = (t * 0.7 + i * 0.33) % 1; ctx.globalAlpha = Math.sin(k * Math.PI); txt('❤️', 360 + i * 80, 860 - k * 200, 60, '#fff'); ctx.globalAlpha = 1; }
    lbl(t, 59.2, 'Kucing itu mengusap kaki Omar');
  }],
  [63.65, (t) => { // penutup
    rect(0, 0, W, H, '#fbd9a0'); ell(540, 800, 330, 330, '#fde7b0'); ell(540, 800, 210, 210, '#fbd66c');
    awanK(200, 330, 0.8); awanK(880, 250, 0.6);
    bukit(1060, 120, 0.006, 0.5, '#9cc26a'); bukit(1160, 100, 0.008, 2, '#86b058'); lapis([[0, 1240], [W, 1240]], '#7da852'); rumput(1885, '#5f8f3e', 110, 3);
    pohon(110, 1180, 0.8); semak(980, 1190, 0.8);
    omar(t, 320, 1450, 0.85, { mood: 'smile' }); kucing(t, 780, 1440, 0.7, 'senang', -1);
    [[0, 'Hewan kecil pun', 80, '#7c2d12', 420], [0.6, 'punya hak atas kita', 80, '#9a3412', 530]].forEach(([d, s, size, c, y]) => { const k = easeInOutCubic(progress(t, 63.9 + d, 64.5 + d)); ctx.globalAlpha = k; txt(s, 540, y + (1 - k) * 24, size, c, 900, 'center', 980); ctx.globalAlpha = 1; });
    const k2 = easeInOutCubic(progress(t, 68.9, 69.6)); ctx.globalAlpha = k2; txt('Jangan sampai ada yang menderita 🤍', 540, 660, 48, '#78350f', 800, 'center', 980); ctx.globalAlpha = 1;
  }],
];

// tekstur kain felt + bayangan tipis antar lapisan (efek cutout)
const FELT = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); const d = g.createImageData(256, 256);
  for (let i = 0; i < d.data.length; i += 4) { const l = Math.random() > 0.5 ? 255 : 60; d.data[i] = d.data[i + 1] = d.data[i + 2] = l; d.data[i + 3] = Math.random() * 38; }
  g.putImageData(d, 0, 0); return ctx.createPattern(c, 'repeat');
})();
SCENES.forEach((sc) => {
  const f = sc[1];
  sc[1] = (t) => {
    ctx.save(); ctx.shadowColor = 'rgba(60,35,10,0.34)'; ctx.shadowBlur = 8; ctx.shadowOffsetX = 3; ctx.shadowOffsetY = 7; f(t); ctx.restore();
    ctx.save(); ctx.fillStyle = FELT; ctx.globalAlpha = 0.6; ctx.fillRect(0, 0, W, H); ctx.restore();
  };
});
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
const vo = new Audio('/assets/audio/kucing-voiceover.mp3');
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
const meong = () => { tone(700, 0.35, 0.1, 1000); setTimeout(() => tone(900, 0.3, 0.08, 600), 320); };
const EVENTS = [[0.3, low], [3.4, meong], [4.4, meong], [11, soft], [17.8, pop], [19.2, meong], [20.6, meong], [30, low], [32, low], [34, low], [38, low], [43.8, pop], [48.6, ding], [54.2, pop], [55.4, pop], [59.5, soft], [64, ding], [69, soft]];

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
  const mime = recMime(true), name = 'kucing-voiceover.' + REC_EXT, chunks = [];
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

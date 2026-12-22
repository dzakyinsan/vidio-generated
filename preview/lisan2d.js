import { drawSubtitles } from '/src/engine/subtitle.js';
import { drawRoundedRect as rr } from '/src/engine/shapes.js';
import { clamp, easeInOutCubic, lerp, progress } from '/src/engine/math.js';
import { startRecordProgress, recMime, REC_EXT } from '/src/engine/recordProgress.js';
import { LISAN_SUBTITLES as SUBS } from '/src/scenes/lisanSubtitles.js';

const $ = (id) => document.getElementById(id);
const W = 1080, H = 1920, DURATION = 82.9;   // panjang video mengikuti voiceover; adegan dirancang 0-94 detik
// Peta [waktu audio, waktu adegan]; agar tiap kalimat adegan jatuh tepat saat diucapkan.
const WARP = [[0,0],[0.06,0.3],[3.06,4.6],[3.64,4.9],[10.18,11],[10.76,11.3],[12.52,13.2],[14.6,15.6],[14.94,15.9],[16.66,17.8],[19.04,20.2],[19.38,20.5],[22.24,22.8],[24.66,26.8],[25,27.1],[31.96,33.6],[32.28,33.9],[34.3,35.6],[37.2,39.4],[37.52,39.7],[40.8,42],[42.06,45],[42.48,45.3],[47.3,50.6],[47.64,50.9],[54.46,56.6],[57.1,60.6],[57.52,60.9],[58.64,62.2],[60.48,64.3],[62.16,66.6],[62.5,66.9],[63.94,69.6],[64.44,69.9],[67.54,74.2],[67.92,74.5],[70.36,77.3],[71.88,79.6],[72.24,79.9],[73.62,81.2],[75.48,84.4],[75.8,84.7],[78.62,88.8],[79,89.1],[82.08,93.4],[82.9,94]];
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

const SCENES = [
  [0, (t) => { // menangis saat berdoa
    sky('#2b1d4a', '#6d4c8d');
    box(190, 280, 700, 900, 340, 'rgba(254,243,199,0.14)'); box(270, 370, 540, 810, 270, 'rgba(254,243,199,0.18)');
    box(120, 1190, 840, 130, 40, '#14532d');
    woman(t, 540, 1260, 1.12, MUKENA, { pray: true, tears: true });
  }],
  [4.75, (t) => { // keluar masjid lalu berbisik
    sky('#7dd3fc', '#fde68a'); mosque(540, 900, 0.82);
    ctx.fillStyle = '#86b35b'; ctx.fillRect(0, 900, W, H);
    const k = easeInOutCubic(progress(t, 4.9, 7));
    woman(t, lerp(540, 330, k), 1270, 0.82, TINI, { mood: t > 7 ? 'sly' : 'smile' });
    woman(t, 800, 1270, 0.78, { hijab: '#db2777', dress: '#f9a8d4' }, { mood: t > 9 ? 'talk' : 'flat', flip: -1 });
    bubble(t, 7.1, 'Eh, udah tahu belum?', 380, 500, 520);
    bubble(t, 8.9, 'Anaknya Bu Siti itu...', 650, 370, 540);
  }],
  [11.15, (t) => {
    sky('#1e293b', '#0f172a');
    split('SUBUH', 'PAGINYA', (y) => {
      ctx.fillStyle = '#312e81'; ctx.fillRect(70, y, 940, 490); ell(880, y + 110, 55, 55, '#fef3c7');
      mosque(330, y + 480, 0.48); woman(t, 790, y + 500, 0.55, MUKENA, { pray: true });
    }, (y) => {
      ctx.fillStyle = '#fde68a'; ctx.fillRect(70, y, 940, 490);
      box(110, y + 300, 330, 150, 25, '#15803d'); [0, 1, 2, 3].forEach((i) => ell(170 + i * 70, y + 290, 45, 45, ['#ef4444', '#84cc16', '#f97316', '#a855f7'][i]));
      woman(t, 620, y + 520, 0.55, TINI, { mood: 'talk' }); woman(t, 860, y + 520, 0.5, { hijab: '#ea580c', dress: '#fdba74' }, { mood: 'flat', flip: -1 });
    }, t, 11.2);
  }],
  [15.75, (t) => {
    sky('#1e293b', '#0f172a');
    split('SENIN: PUASA', 'SORENYA', (y) => {
      ctx.fillStyle = '#bae6fd'; ctx.fillRect(70, y, 940, 490); ell(860, y + 130, 80, 80, '#facc15');
      woman(t, 540, y + 510, 0.58, TINI, { pray: true });
    }, (y) => {
      ctx.fillStyle = '#fed7aa'; ctx.fillRect(70, y, 940, 490);
      woman(t, 270, y + 520, 0.56, TINI, { mood: 'sly' });
      box(520, y + 120, 440, 350, 40, '#075e54'); txt('Status WA', 740, y + 175, 36, '#a7f3d0');
      txt('Ada ya orang', 740, y + 270, 44, '#fff', 800); txt('sok suci,', 740, y + 330, 44, '#fff', 800); txt('padahal... 🙄', 740, y + 390, 44, '#fff', 800);
    }, t, 15.8);
  }],
  [20.35, (t) => { // sedekah
    sky('#ecfccb', '#bef264');
    box(590, 790, 380, 470, 30, '#166534'); box(690, 830, 180, 28, 14, '#052e16'); txt('KOTAK', 780, 970, 60, '#fff', 900); txt('AMAL', 780, 1050, 60, '#fff', 900);
    const u = easeInOutCubic(progress(t, 20.8, 22.2));
    ctx.save(); ctx.globalAlpha = 1 - progress(t, 22, 22.3); box(690, lerp(500, 800, u), 180, 100, 14, '#f87171'); ctx.restore();
    woman(t, 320, 1270, 0.95, TINI, { mood: t < 22.6 ? 'smile' : 'sly' });
    bubble(t, 22.8, 'Saya mah bisa sedekah.', 500, 320, 660);
    bubble(t, 24.6, 'Nggak kayak sebelah.', 600, 470, 620);
  }],
  [26.95, (t) => { // dagangan sepi
    sky('#cbd5e1', '#94a3b8');
    stall(t, 540, 1270, 1);
    woman(t, 540, 1020, 0.6, SITI, { mood: 'sad' });
    ['katanya minyak bekas...', 'jangan beli di situ', 'iya, aku juga dengar'].forEach((s, i) => bubble(t, 29 + i * 1.3, s, [330, 750, 420][i], [270, 390, 510][i] - 20, 560, '#1f2937', '#f9fafb'));
  }],
  [33.75, (t) => { // anak bertanya
    room(false);
    woman(t, 350, 1270, 0.95, SITI, { mood: 'smile' }); child(t, 810, 1270, 0.82);
    bubble(t, 35.6, 'Bu, kenapa teman-teman', 610, 480, 700);
    bubble(t, 36.9, 'nggak boleh main sama aku lagi?', 610, 630, 860);
  }],
  [39.55, (t) => { // menangis setelah anak tidur
    room(true);
    box(560, 1120, 470, 160, 40, '#1d4ed8');
    const k = progress(t, 41.6, 42.4);
    child(t, 1010, 1080, 0.62, true);
    if (k > 0) txt('z z z', 660, 830 - Math.sin(t * 2) * 25, 64, `rgba(226,232,240,${k})`, 800);
    woman(t, 300, 1270, 0.92, SITI, t < 42.2 ? { mood: 'smile' } : { mood: 'cry', tears: true });
  }],
  [45.15, (t) => { // pengajian
    sky('#fef3c7', '#fcd34d');
    box(100, 260, 880, 620, 300, 'rgba(120,53,15,0.12)');
    woman(t, 540, 860, 0.72, { hijab: '#1e3a8a', dress: '#3b82f6' }, { mood: t > 48 ? 'talk' : 'smile' });
    ctx.fillStyle = '#166534'; ctx.fillRect(0, 860, W, H);
    woman(t, 190, 1290, 0.58, { hijab: '#be185d', dress: '#f472b6' });
    woman(t, 890, 1290, 0.58, { hijab: '#a16207', dress: '#facc15' });
    woman(t, 540, 1310, 0.72, TINI, { mood: 'smile' });
    bubble(t, 48.2, 'Ibu-ibu, dengarkan kisah ini...', 540, 230, 780);
  }],
  [50.75, (t) => hadith(t, [
    [51.1, 'Seorang wanita', 56, '#fff'], [52.4, '🌙  rajin salat malam', 50, '#fde68a'], [53.6, '🍃  rajin puasa', 50, '#fde68a'], [54.8, '🤲  rajin sedekah', 50, '#fde68a'],
    [56.6, 'tetapi', 50, '#cbd5e1'], [57.3, 'menyakiti tetangganya', 58, '#f87171'], [58.3, 'dengan lisannya.', 58, '#f87171'],
  ])],
  [60.75, (t) => hadith(t, [
    [61.0, 'Rasulullah ﷺ menjawab:', 48, '#cbd5e1'], [62.2, '“Tidak ada kebaikan', 64, '#fff'], [63.0, 'padanya.', 64, '#fff'], [64.3, 'Dia termasuk', 64, '#f87171'], [65.0, 'penghuni neraka.”', 64, '#f87171'],
  ], true)],
  [66.75, (t) => { // senyum hilang
    sky('#1f2937', '#030712');
    const z = lerp(1.25, 1.55, easeInOutCubic(progress(t, 66.8, 69.7)));
    woman(t, 540, 690 + 540 * z, z, TINI, { mood: t < 67.7 ? 'smile' : t < 68.7 ? 'flat' : 'sad', tears: t > 69 });
  }],
  [69.75, (t) => { // pagi di depan lapak
    sky('#fde68a', '#fdba74'); ell(880, 250, 120, 120, '#fff7ed');
    stall(t, 650, 1270, 1);
    woman(t, 650, 1020, 0.58, SITI, { mood: 'flat' });
    woman(t, lerp(-200, 205, easeInOutCubic(progress(t, 69.9, 72))), 1300, 0.78, TINI, { mood: 'sad' });
  }],
  [74.35, (t) => { // diborong, minta maaf
    sky('#fde68a', '#fdba74');
    stall(t, 650, 1270, 1 - progress(t, 75.2, 76.8));
    woman(t, 650, 1020, 0.58, SITI, { mood: 'flat' });
    woman(t, 205, 1300, 0.78, TINI, { mood: t < 77 ? 'sad' : 'cry', tears: t > 77 });
    bubble(t, 74.7, 'Saya borong semua.', 400, 270, 560);
    bubble(t, 77.3, 'Dan... maafin saya.', 450, 410, 560);
  }],
  [79.75, (t) => { // dimaafkan
    sky('#fecdd3', '#fde68a');
    const k = easeInOutCubic(progress(t, 81.5, 83.5));
    woman(t, lerp(270, 350, k), 1270, 0.92, TINI, { mood: t < 82.5 ? 'cry' : 'smile', tears: true });
    woman(t, lerp(810, 730, k), 1270, 0.92, SITI, { mood: 'smile', flip: -1 });
    bubble(t, 81.2, 'Saya udah maafin dari kemarin, Bu.', 540, 340, 900);
    for (let i = 0; i < 9; i++) { const u = (t * 0.22 + i / 9) % 1; ctx.globalAlpha = progress(t, 82.4, 83) * (1 - u); txt('🤍', 130 + i * 102, 820 - u * 620, 56, '#fff'); } ctx.globalAlpha = 1;
  }],
  [84.55, (t) => { // penutup
    sky('#312e81', '#f59e0b');
    ell(540, 1120, 330, 330, 'rgba(254,243,199,0.55)'); mosque(540, 1300, 0.78, '#1e1b4b', '#1e1b4b');
    const line = (at, s, y, c) => { const k = easeInOutCubic(progress(t, at, at + 0.7)); ctx.globalAlpha = k; txt(s, 540, y + (1 - k) * 30, 58, c, 800, 'center', 980); ctx.globalAlpha = 1; };
    line(84.9, 'Mungkin yang perlu kita jaga', 310, '#fff'); line(85.8, 'bukan cuma salat kita.', 390, '#fff');
    line(89.2, 'Tapi juga, apa yang kita ucapkan', 520, '#fde047'); line(90.3, 'setelah salam.', 600, '#fde047');
  }],
];
function hadith(t, lines, source = false) {
  sky('#04261c', '#064e3b');
  for (let i = 0; i < 40; i++) ell((i * 263) % W, (i * 419) % 1300, 4, 4, `rgba(254,243,199,${0.25 + 0.25 * Math.sin(t * 1.5 + i)})`);
  rr(ctx, 70, 250, 940, 960, 60); ctx.fillStyle = 'rgba(2,20,15,0.6)'; ctx.fill(); ctx.strokeStyle = '#d4af37'; ctx.lineWidth = 5; ctx.stroke();
  const gap = 118, y0 = 690 - ((lines.length - 1) * gap) / 2;
  lines.forEach(([at, s, size, c], i) => {
    const k = easeInOutCubic(progress(t, at, at + 0.6)); ctx.globalAlpha = k;
    txt(s, 540, y0 + i * gap + (1 - k) * 28, size, c, 800, 'center', 870); ctx.globalAlpha = 1;
  });
  if (source) { ctx.globalAlpha = progress(t, 61.6, 62.3); txt('HR. Bukhari dalam Al-Adab Al-Mufrad no. 119', 540, 1110, 32, '#d4af37', 600); txt('Ahmad no. 9675 · disahihkan Al-Albani', 540, 1158, 32, '#d4af37', 600); ctx.globalAlpha = 1; }
}

const wm = new Image(); wm.src = '/assets/images/watermark-light.png';
function render(t) {
  let i = 0; while (i < SCENES.length - 1 && t >= SCENES[i + 1][0]) i++;
  SCENES[i][1](t);
  const cut = i ? 1 - progress(t, SCENES[i][0], SCENES[i][0] + 0.35) : 1 - progress(t, 0, 0.3);
  if (cut > 0) { ctx.fillStyle = `rgba(3,7,18,${cut})`; ctx.fillRect(0, 0, W, H); }
  const title = fade(t, 0, 0.1, 3.8, 4.4);
  if (title > 0) { ctx.globalAlpha = title; box(110, 190, 860, 130, 65, 'rgba(255,255,255,0.95)'); txt('Rajin Salat, Tapi Lidahnya...', 540, 258, 58, '#4c1d95', 900, 'center', 800); ctx.globalAlpha = 1; }
  if (wm.complete && wm.naturalWidth) ctx.drawImage(wm, 50, 90, 70 * (wm.naturalWidth / wm.naturalHeight), 70);
  drawSubtitles(ctx, SUBS, t, W, H, { y: H * 0.775, fontSize: 48, lineHeight: 62 });
}

// ---------------- audio: voiceover + efek suara ----------------
const vo = new Audio('/assets/audio/rajin-solat-voiceover.mp3');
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
const EVENTS = [[0.2, soft], [7.1, pop], [8.9, pop], [22.8, pop], [24.6, pop], [29, pop], [30.3, pop], [31.6, pop], [35.6, pop], [36.9, pop], [42.2, soft],
  [48.2, pop], [50.9, soft], [57.3, low], [64.3, low], [67.7, low], [74.7, pop], [77.3, pop], [81.2, ding], [84.9, soft], [89.2, ding]];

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
  const mime = recMime(true), name = 'rajin-salat-tapi-lidahnya.' + REC_EXT, chunks = [];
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

// Karakter tetap channel "Kamu Tahu Kan?" (acuan: assets/images/characters-ref.png).
// Pakai: const tokoh = makeTokoh(ctx);  tokoh(t, x, y, skala, id, mood, flip)
//   (x, y) = tengah bawah badan, tinggi sekitar 735 px pada skala 1.
//   id   : 'omar' (hoodie hitam, rambut keriting) | 'afkar' (topi + kacamata) | 'lyra' (hijab pink + tote bag) | 'nala' (hijab hitam + bunga)
//          (alias lama: obing=omar, sugeng=afkar, sari=lyra, hijabHitam=nala)
//          figuran: 'bos' | 'ayah' | 'rekan'
//   mood : smile | happy | talk | sad | cry | flat | sly | sleep | kesal (mata setengah, melirik, alis turun) | marah (teriak) | mikir
//   prop : (param ke-8) 'boba' | 'laptop' | 'buku' | null
const SKIN = '#fbcfb0', INK = '#2a1f1c';
const OUT = '#2a1f1c';
const LOOKS = {
  omar: { baju: '#373130', rambut: '#2b211e', hair: 'curly', hoodie: true },
  afkar: { baju: '#f4ecda', rambut: '#3b2a24', hair: 'cap', kacamata: INK, belang: '#7b8154' },
  lyra: { baju: '#f4eadb', hijab: '#eea9a5', lipat: '#dd908d', pita: true, tas: true },
  nala: { baju: '#e8c9a5', hijab: '#393233', lipat: '#272122', kacamata: '#fffaf0', bunga: true, kancing: true },
  bos: { baju: '#2b3a55', rambut: '#2f2421', hair: 'short', kacamata: INK, kumis: INK },
  ayah: { baju: '#aab4c2', rambut: '#d5d8dd', hair: 'short', kumis: '#aeb3bb' },
  rekan: { baju: '#8fa7bf', rambut: '#3b2a24', hair: 'short', kumis: INK },
};
export function makeTokoh(ctx) {
  const ell = (x, y, rx, ry, c, rot = 0, o = false) => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); ctx.fillStyle = c; ctx.fill(); if (o) { ctx.strokeStyle = OUT; ctx.lineWidth = 6; ctx.stroke(); } };
  const path = (d, c, o = false) => { const p = new Path2D(d); ctx.fillStyle = c; ctx.fill(p); if (o) { ctx.strokeStyle = OUT; ctx.lineWidth = 6; ctx.lineJoin = 'round'; ctx.stroke(p); } };
  const line = (d, c, w) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(new Path2D(d)); };
  const BADAN = 'M-172 -6 C-176 -230 -150 -360 -70 -400 L70 -400 C150 -360 176 -230 172 -6 Q172 0 160 0 L-160 0 Q-172 0 -172 -6 Z';
  function badan(L) {
    path(BADAN, L.baju, true);
    if (L.belang) {
      ctx.save(); ctx.clip(new Path2D(BADAN));
      ctx.fillStyle = L.belang; for (let y = -318; y < -20; y += 58) ctx.fillRect(-190, y, 380, 17);
      line('M-105 -365 C-40 -290 10 -240 70 -185', '#515a37', 42);
      path('M25 -250 C90 -275 165 -185 180 -125 C150 -85 85 -95 50 -140 C15 -185 0 -235 25 -250 Z', '#5b643e');
      ctx.restore();
    }
    if (L.pita) {
      line('M0 -228 C-55 -285 -85 -185 0 -215 C85 -185 55 -285 0 -228 M-8 -215 L-24 -115 M8 -215 L24 -115', '#e8a09c', 17);
    }
    if (L.kancing) [-160, -102, -44].forEach((y) => ell(0, y, 9, 9, '#4a3b33'));
  }
  function wajah(t, x, L, mood) {
    ell(0, -425, 58, 45, '#efb999');
    if (!L.hijab) { ell(-145, -478, 38, 46, SKIN, 0, true); ell(145, -478, 38, 46, SKIN, 0, true); }
    ell(0, -500, L.hijab ? 128 : 140, L.hijab ? 135 : 140, SKIN, 0, true);
    ell(-78, -446, 31, 27, 'rgba(244,135,135,0.55)'); ell(78, -446, 31, 27, 'rgba(244,135,135,0.55)');
    const kesal = mood === 'kesal' || mood === 'marah', mikir = mood === 'mikir', panik = mood === 'panik';
    const shut = mood === 'sleep' || mood === 'cry' || (t + x * 0.01) % 3.6 < 0.14;
    [-48, 48].forEach((ex, i) => {
      if (shut) line(`M${ex - 21} -493 Q${ex} -468 ${ex + 21} -493`, INK, 9);
      else if (panik) { ell(ex, -494, 29, 34, '#fff', 0, true); ell(ex + Math.sin(t * 25) * 3, -494, 9, 11, INK); }
      else if (kesal) {
        // mata setengah tertutup, melirik ke samping (seperti gambar acuan)
        ell(ex + 9, -490, 17, mood === 'marah' ? 20 : 13, INK);
        ell(ex + 14, -496, 6, 6, '#fff');
        line(`M${ex - 26} ${-502 + (i ? 0 : 4)} L${ex + 28} ${-505 + (i ? 4 : 0)}`, INK, 9);
      }
      else { ell(ex + (mikir ? 8 : 0), -494 - (mikir ? 5 : 0), 20, 23, INK); ell(ex + (mikir ? 15 : 7), -502 - (mikir ? 5 : 0), 8, 8, '#fff'); }
      const d = mood === 'sad' || mood === 'cry' ? (i ? -15 : 15) : mood === 'sly' ? (i ? -12 : 12) : kesal ? (i ? 20 : -20) : panik ? (i ? -22 : 22) : 0;
      const by = panik ? -22 : 0; line(`M${ex - 29} ${-550 + d + by} Q${ex} ${-568 + by} ${ex + 29} ${-550 - d + by}`, INK, 12);
      if (L.kacamata) { ctx.beginPath(); ctx.arc(ex * 1.12, -492, 49, 0, 7); ctx.strokeStyle = L.kacamata; ctx.lineWidth = 8; ctx.stroke(); }
    });
    if (L.kacamata) line('M-9 -498 Q0 -510 9 -498', L.kacamata, 8);
    if (L.kumis) path('M-58 -424 Q0 -468 58 -424 Q0 -440 -58 -424 Z', L.kumis);
    if (mood === 'happy') { path('M-48 -425 L48 -425 C48 -350 -48 -350 -48 -425 Z', '#a33b3b'); ell(0, -386, 29, 17, '#ee7a75'); }
    else if (mood === 'talk') ell(0, -398, 34, 15 + Math.abs(Math.sin(t * 9)) * 25, '#a33b3b');
    else if (mood === 'sad' || mood === 'cry') line('M-34 -390 Q0 -425 34 -390', INK, 10);
    else if (mood === 'flat' || mood === 'sleep') line('M-30 -402 L30 -402', INK, 10);
    else if (mood === 'sly') line('M-38 -405 Q12 -385 48 -425', INK, 10);
    else if (mood === 'kesal') line('M-24 -402 L26 -405', INK, 10);
    else if (mood === 'marah') { path('M-52 -430 L52 -430 C50 -352 -50 -352 -52 -430 Z', '#8f2f2f'); ell(0, -378, 26, 13, '#ee7a75'); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke(new Path2D('M-52 -430 L52 -430 C50 -352 -50 -352 -52 -430 Z')); }
    else if (mood === 'panik') { ell(0, -390, 30, 36, '#8f2f2f', 0, true); ell(0, -378, 18, 12, '#ee7a75'); [-1, 1].forEach((d, k) => { const u = (t * 1.3 + k * 0.5) % 1; ctx.globalAlpha = 1 - u * 0.5; path('M0 -30 C-14 -4 -16 14 0 18 C16 14 14 -4 0 -30 Z'.replace(/(-?\d+) (-?\d+)/g, (m, a, b) => (Number(a) + d * 138) + ' ' + (Number(b) - 560 + u * 70)), '#60a5fa'); ctx.globalAlpha = 1; }); }
    else if (mood === 'mikir') line('M-14 -402 Q0 -414 14 -402', INK, 9);
    else line('M-42 -413 Q0 -375 42 -413', INK, 10);
  }
  function rambut(L) {
    if (L.hair === 'curly') {
      const R = L.rambut; const bumps = [];
      for (let a = 0; a <= 12; a++) { const th = Math.PI * (1.02 + a * 0.08 * 1.0); bumps.push([Math.cos(th) * 150, -520 + Math.sin(th) * 165, 46 + (a % 2) * 8]); }
      bumps.forEach(([bx, by, br]) => { ctx.beginPath(); ctx.arc(bx, by, br + 4, 0, 7); ctx.fillStyle = OUT; ctx.fill(); });
      bumps.forEach(([bx, by, br]) => ell(bx, by, br, br, R));
      path('M-146 -505 C-150 -640 150 -640 146 -505 C130 -565 100 -590 60 -592 L-60 -592 C-100 -590 -130 -565 -146 -505 Z', R);
    } else if (L.hair === 'wavy') {
      path('M-145 -500 C-200 -640 -130 -690 -90 -680 C-60 -750 50 -745 80 -700 C160 -720 210 -640 145 -500 C140 -560 120 -590 85 -595 C45 -575 20 -590 5 -615 C-20 -575 -70 -580 -95 -600 C-130 -585 -140 -550 -145 -500 Z', L.rambut);
    } else if (L.hair === 'cap') {
      path('M-145 -500 C-150 -610 150 -610 145 -500 C135 -560 110 -585 70 -590 L-70 -590 C-110 -585 -135 -560 -145 -500 Z', L.rambut);
      path('M-140 -560 C-160 -750 160 -750 140 -560 C100 -592 -100 -592 -140 -560 Z', '#eadfc6', true);
      path('M-45 -588 C-55 -672 55 -672 45 -588 Z', L.rambut);
      line('M-45 -590 L45 -590', '#d7c9ab', 24);
    } else {
      path('M-144 -500 C-175 -720 175 -720 144 -500 C135 -575 100 -600 0 -600 C-100 -600 -135 -575 -144 -500 Z', L.rambut, true);
    }
  }
  const ALIAS = { obing: 'omar', sugeng: 'afkar', sari: 'lyra', hijabHitam: 'nala' };
  function prop(t, p, L) {
    if (p === 'boba') {
      path('M120 -330 C160 -330 190 -300 185 -250 L120 -250 Z', L.baju, true);
      path('M118 -300 L190 -300 L178 -200 L130 -200 Z', '#f1e3cf', true);
      path('M121 -250 L187 -250 L178 -200 L130 -200 Z', '#9c6b4a');
      [[145,-215],[160,-222],[168,-208],[138,-208]].forEach(([bx, by]) => ell(bx, by, 6, 6, '#2a1f1c'));
      line('M155 -300 L170 -360', '#d86a4f', 9);
    } else if (p === 'laptop') {
      path('M-150 -120 L150 -120 L130 -20 L-130 -20 Z', '#c9ccd1', true);
      path('M-130 -200 L130 -200 L150 -120 L-150 -120 Z', '#d9dce1', true);
      ell(0, -160, 14, 14, '#8c9096');
    } else if (p === 'buku') {
      path('M-110 -300 L110 -300 L110 -180 L-110 -180 Z', '#3d5a80', true);
      line('M0 -300 L0 -180', OUT, 5);
    }
  }
  return function tokoh(t, x, y, s, id, mood = 'smile', flip = 1, pr = null) {
    id = ALIAS[id] || id;
    const L = LOOKS[id];
    ctx.save(); ctx.translate(x, y + Math.sin(t * 2 + x) * 4); ctx.scale(s * flip, s);
    ell(0, 14, 185, 28, 'rgba(0,0,0,0.14)');
    badan(L);
    if (L.hijab) {
      path('M0 -720 C-240 -720 -195 -450 -170 -370 C-185 -300 -175 -270 -160 -245 C-60 -270 60 -270 160 -245 C175 -270 185 -300 170 -370 C195 -450 240 -720 0 -720 Z', L.hijab, true);
      wajah(t, x, L, mood);
      line('M-135 -430 C-90 -350 60 -330 125 -385', L.lipat, 9);
      if (L.bunga) { for (let i = 0; i < 5; i++) ell(140 + Math.cos(i * 1.256) * 25, -600 + Math.sin(i * 1.256) * 25, 24, 24, '#fdf6e8'); ell(140, -600, 17, 17, '#f4c983'); }
    } else {
      if (L.hoodie) {
        path('M-130 -385 C-160 -300 -90 -260 0 -300 C90 -260 160 -300 130 -385 C60 -420 -60 -420 -130 -385 Z', '#272222');
        line('M-45 -300 L-45 -220 M45 -300 L45 -220', '#56504e', 9);
        path('M82 -205 L76 -242 L93 -225 L103 -250 L113 -225 L130 -242 L124 -205 Z', '#fff');
      }
      wajah(t, x, L, mood);
      rambut(L);
    }
    if (L.tas) { line('M-95 -400 C-150 -330 -175 -200 -150 -150', '#d9cdb8', 12); path('M-210 -170 L-95 -170 L-100 -40 L-205 -40 Z', '#f1e8d6', true); }
    if (pr) prop(t, pr, L);
    ctx.restore();
  };
}

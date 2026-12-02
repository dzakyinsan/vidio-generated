function cue(start, end, text) {
  const parts = text.trim().split(/\s+/);
  const step = (end - start) / parts.length;
  return {
    start,
    end,
    words: parts.map((w, idx) => ({
      text: w,
      start: start + idx * step,
      end: start + (idx + 1) * step,
    })),
  };
}

/**
 * Subtitle karaoke: "Jangan Abaikan Tanda Heat Stroke Saat Berolahraga" (80 detik), pemeran: Obing.
 *
 * Alur:
 *  0.0 - 4.6s  : HOOK (cuplikan Obing sempoyongan, gerak lambat)
 *  4.8 - 29.4s : Cerita: lari siang bolong, botol tertinggal, tanda awal (heat exhaustion), lalu heat stroke & ambruk
 * 29.6 - 53.2s : Di dalam tubuh: otot = sumber panas, keringat menguap = pendingin, udara lembap + dehidrasi,
 *                suhu inti > 40°C, pengatur suhu di otak kewalahan, organ rusak, bisa fatal
 * 53.4 - 68.0s : Pertolongan pertama: telepon 119/112, tempat teduh, lepas pakaian, dinginkan, minum bila sadar
 * 68.2 - 80.0s : Pencegahan + ajakan follow
 */
export const HEAT_STROKE_SUBTITLES = [
  // Hook
  cue(0.1, 4.6, "Kamu mungkin berpikir ini hanya kelelahan biasa, padahal bisa menjadi kondisi yang mengancam nyawa."),
  // Babak 1 — Cerita (4.8 - 29.4s)
  cue(4.8, 8.2, "Siang itu, jam dua belas, Obing lari keliling lapangan di bawah terik matahari."),
  cue(8.4, 11.8, "Botol minumnya ketinggalan. \"Ah, tanggung, satu putaran lagi!\""),
  cue(12.0, 15.4, "Keringatnya bercucuran, kepala mulai pusing, otot kram..."),
  cue(15.6, 18.8, "Ini tanda awal: kelelahan akibat panas, atau heat exhaustion."),
  cue(19.0, 22.6, "Tapi Obing terus memaksa. Lalu... langkahnya mulai sempoyongan."),
  cue(22.8, 26.2, "Ia linglung, bicaranya ngelantur, kulitnya merah dan panas."),
  cue(26.4, 29.4, "Ini sudah heat stroke! Kondisi gawat darurat."),
  // Babak 2 — Di dalam tubuh (29.6 - 53.2s)
  cue(29.6, 33.2, "Apa yang terjadi di dalam tubuhnya? Yuk kita lihat."),
  cue(33.4, 37.4, "Saat berolahraga, otot menghasilkan banyak panas. Normalnya, tubuh membuangnya lewat keringat yang menguap."),
  cue(37.6, 41.6, "Tapi di udara panas dan lembap, keringat sulit menguap. Ditambah kurang minum, keringat pun berkurang."),
  cue(41.8, 45.6, "Panas terus menumpuk, suhu inti tubuh bisa tembus di atas 40 derajat Celsius!"),
  cue(45.8, 49.8, "Pusat pengatur suhu di otak kewalahan. Otak, jantung, ginjal, dan hati mulai rusak."),
  cue(50.0, 53.2, "Tanpa pertolongan cepat, heat stroke bisa berakibat fatal."),
  // Babak 3 — Pertolongan pertama (53.4 - 68.0s)
  cue(53.4, 56.6, "Jadi, apa yang harus dilakukan? Pertama, segera telepon 119 atau 112."),
  cue(56.8, 60.2, "Pindahkan ke tempat teduh, lalu lepaskan pakaian yang berlebih."),
  cue(60.4, 64.4, "Dinginkan secepatnya: siram atau rendam dengan air dingin, kompres es di leher, ketiak, dan lipatan paha."),
  cue(64.6, 68.0, "Kalau masih sadar, beri minum sedikit-sedikit. Kalau tidak sadar, jangan diberi minum."),
  // Babak 4 — Pencegahan (68.2 - 80.0s)
  cue(68.2, 72.4, "Mencegahnya mudah: minum cukup sebelum, saat, dan sesudah olahraga, dan hindari jam 10 sampai jam 4 sore."),
  cue(72.6, 76.6, "Pakai baju tipis, dan kalau mulai pusing atau mual, berhenti. Jangan dipaksa!"),
  cue(76.8, 79.8, "Follow untuk tips kesehatan lainnya!"),
];

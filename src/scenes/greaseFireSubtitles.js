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
 * Subtitle karaoke: "Kebakaran Wajan — Kenapa Minyak Terbakar Tidak Boleh Disiram Air?" (80 detik).
 * Tersinkron presisi dengan voiceover assets/audio/voiceover-grease-fire.mp3 (79.80s).
 *
 * Alur:
 *  0.05 - 14.15s : Bimo menggoreng, HP bunyi, wajan ditinggal, minyak berasap lalu terbakar, Bimo ambil air
 * 14.36 - 17.65s : FREEZE "STOP! Jangan pernah siram minyak terbakar pakai air!"
 * 17.86 - 42.95s : Lab gerak lambat (cutaway wajan): air tenggelam -> mendidih -> uap 1.700x -> bola api
 * 43.16 - 47.05s : Simulasi di dapur: bola api menyambar lemari, langit-langit & wajah
 * 47.28 - 73.34s : Cara yang benar: matikan kompor, tutup wajan, kain basah, tunggu dingin, damkar 113
 * 73.54 - 79.68s : Ringkasan "Matikan, Tutup, Tunggu. Jangan pakai air!" + ajakan follow
 */
export const GREASE_FIRE_SUBTITLES = [
  // Babak 1 — Cerita: wajan ditinggal (0 - 14.15s)
  cue(0.05, 2.35, "Bimo lagi asyik goreng tempe di dapur."),
  cue(2.60, 6.25, "Tiba-tiba HP-nya bunyi, wajan ditinggal sebentar..."),
  cue(6.52, 8.75, "Minyak makin panas, mulai berasap..."),
  cue(8.96, 10.85, "Wusss! Minyaknya terbakar!"),
  cue(11.05, 14.15, "Bimo panik, langsung ambil segelas air buat menyiram..."),
  // Babak 2 — Freeze (14.36 - 17.65s)
  cue(14.36, 17.65, "STOP! Jangan pernah siram minyak terbakar pakai air!"),
  // Babak 3 — Sains gerak lambat (17.86 - 42.95s)
  cue(17.86, 20.45, "Kenapa? Yuk kita lihat dalam gerak lambat."),
  cue(20.80, 24.98, "Minyak yang terbakar panasnya bisa lebih dari 300 derajat Celsius."),
  cue(25.18, 29.12, "Air lebih berat dari minyak, jadi langsung tenggelam ke dasar wajan."),
  cue(29.32, 32.55, "Di sana, air mendidih seketika dan berubah jadi uap."),
  cue(32.76, 35.88, "Volumenya mengembang sampai 1.700 kali lipat!"),
  cue(36.12, 39.75, "Uap itu meledak ke atas sambil melontarkan butiran minyak panas..."),
  cue(39.92, 42.95, "yang langsung tersambar api jadi bola api raksasa!"),
  // Babak 4 — Simulasi di dapur (43.16 - 47.05s)
  cue(43.16, 47.05, "Apinya bisa menyambar lemari, langit-langit, bahkan wajahmu."),
  // Babak 5 — Cara yang benar (47.28 - 73.34s)
  cue(47.28, 49.25, "Jadi, apa yang harus dilakukan?"),
  cue(49.48, 51.15, "Pertama, matikan kompor."),
  cue(51.40, 54.88, "Kedua, tutup rapat wajan dengan tutup panci atau loyang."),
  cue(55.05, 59.10, "Api butuh oksigen. Begitu oksigennya habis, api padam sendiri."),
  cue(59.30, 62.80, "Bisa juga pakai kain basah yang diperas, atau selimut api."),
  cue(63.05, 67.98, "Ketiga, tunggu sampai dingin. Jangan buka tutupnya, jangan pindahkan wajannya."),
  cue(68.20, 73.34, "Kalau api sudah membesar, segera keluar dan telepon pemadam kebakaran di 113."),
  // Babak 6 — Penutup (73.54 - 79.68s)
  cue(73.54, 77.30, "Ingat: matikan, tutup, tunggu. Jangan pakai air!"),
  cue(77.55, 79.68, "Follow untuk tips keselamatan lainnya!"),
];

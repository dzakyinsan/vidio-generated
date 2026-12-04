function cue(start, end, text) {
  const parts = text.trim().split(' ');
  const step = (end - start) / parts.length;
  return { start, end, words: parts.map((w, i) => ({ text: w, start: start + i * step, end: start + (i + 1) * step })) };
}

/** Subtitle karaoke: "Mitos: Makin Banyak Keringat, Makin Banyak Lemak Terbakar", pemeran: Doni. */
export const KERINGAT_SUBTITLES = [
  cue(0.2, 5.6, 'Lari siang bolong pakai jaket tebal. Biar lemaknya cepat luntur, katanya!'),
  cue(5.9, 10.4, 'Doni percaya, makin banyak keringat, makin banyak lemak yang terbakar.'),
  cue(10.7, 14.4, 'Selesai lari, timbangannya turun satu kilo. Berhasil?'),
  cue(14.7, 16.2, 'Eits, itu mitos!'),
  cue(16.5, 21.0, 'Keringat adalah cara tubuh mendinginkan diri, bukan lemak yang meleleh.'),
  cue(21.3, 26.0, 'Yang hilang sebagian besar air, dan akan kembali setelah kamu minum.'),
  cue(26.3, 31.5, 'Jaket tebal membuat panas terperangkap. Risikonya dehidrasi, bahkan heat stroke.'),
  cue(31.8, 37.0, 'Lalu lemak keluar lewat mana? Sebagian besar lewat napas, sebagai karbon dioksida!'),
  cue(37.3, 42.6, 'Cara yang benar: pertama, makan sedikit di bawah kebutuhan, perbanyak sayur dan protein.'),
  cue(42.9, 46.8, 'Kedua, olahraga sedang minimal seratus lima puluh menit seminggu.'),
  cue(47.1, 49.8, 'Ketiga, latihan kekuatan otot dua kali seminggu.'),
  cue(50.1, 53.0, 'Keempat, tidur cukup dan kurangi minuman manis.'),
  cue(53.3, 56.8, 'Turun pelan, sekitar setengah kilo seminggu, lebih mudah dipertahankan.'),
  cue(57.1, 59.8, 'Ingat, yang dibakar itu lemak, bukan diperas keringatnya!'),
];

function cue(start, end, text) {
  const parts = text.trim().split(' ');
  const step = (end - start) / parts.length;
  return { start, end, words: parts.map((w, i) => ({ text: w, start: start + i * step, end: start + (i + 1) * step })) };
}

/** Subtitle karaoke: "Kok Hidup Dia Enak Terus?", satu cue per baris naskah voiceover. */
export const ENAK_SUBTITLES = [
  cue(0.3, 4.0, 'Jam sebelas malam. Dewi masih menatap layar HP-nya.'),
  cue(4.3, 8.0, 'Story Rani lagi. Liburan di Bali. "Kok hidup dia enak terus, ya?"'),
  cue(8.3, 13.2, 'Rani makan di restoran mewah. Dewi makan pakai tempe.'),
  cue(13.5, 18.6, 'Rani naik mobil baru. Dewi dorong motor yang mogok.'),
  cue(18.9, 24.0, 'Rani dapat bunga. Dewi dapat tagihan listrik.'),
  cue(24.3, 29.4, 'Malam itu suaminya pulang, bangga membawa martabak.'),
  cue(29.7, 33.4, 'Anaknya ingin menunjukkan gambar. Dewi tidak menoleh.'),
  cue(33.7, 38.4, '"Suami orang ngajak ke Bali. Kamu cuma bisa beli martabak."'),
  cue(38.7, 43.6, 'Besoknya, saat mengantar anaknya berobat, Dewi melihat Rani. Sendirian. Menangis.'),
  cue(43.9, 48.4, '"Enak ya kamu, Wi. Suamimu pulang tiap malam. Kamu punya anak."'),
  cue(48.7, 53.6, '"Aku nunggu sembilan tahun. Dan hari ini... aku keguguran lagi."'),
  cue(53.9, 59.6, 'Di Bali, ternyata dia sendirian. Di restoran, kursi di depannya kosong.'),
  cue(59.9, 64.0, 'Dan bunga itu... dia beli sendiri.'),
  cue(64.3, 73.0, 'Rasulullah bersabda, "Lihatlah orang yang di bawahmu, dan jangan melihat orang yang di atasmu. Itu lebih pantas, agar kalian tidak meremehkan nikmat Allah."'),
  cue(73.3, 78.4, 'Dewi pulang. Martabak itu masih utuh. Suami dan anaknya ketiduran, menunggunya.'),
  cue(78.7, 84.4, 'Dia membuka gambar anaknya. Mereka bertiga, dengan tulisan: "Rumahku paling enak."'),
  cue(84.7, 89.8, 'Bisa jadi, hidup yang kamu keluhkan hari ini,'),
  cue(90.1, 95.0, 'adalah hidup yang sedang orang lain minta dalam doanya.'),
];

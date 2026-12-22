function cue(start, end, text) {
  const parts = text.trim().split(' ');
  const step = (end - start) / parts.length;
  return { start, end, words: parts.map((w, i) => ({ text: w, start: start + i * step, end: start + (i + 1) * step })) };
}

export const MARAH_SUBTITLES = [
  cue(0.3, 4.5, 'Jam tujuh empat puluh lima. Alarm Omar tidak bunyi. Hari ini ada rapat penting.'),
  cue(4.8, 9.0, 'Dia ngebut naik motor. Tapi jalan raya macet total.'),
  cue(9.3, 13.5, 'Lalu satu motor mogok, persis di depannya.'),
  cue(13.8, 18.0, 'Omar membunyikan klakson, lagi dan lagi. Mukanya makin merah.'),
  cue(18.3, 23.0, '"WOY! MINGGIR! Kalau mogok jangan di tengah jalan!"'),
  cue(23.3, 29.0, 'Pemilik motor itu menoleh pelan. Afkar, dan di boncengannya, istrinya yang hamil besar, menahan sakit.'),
  cue(29.3, 34.0, '"Maaf, Mas. Istri saya mau melahirkan, dan motornya mati di sini."'),
  cue(34.3, 38.5, 'Klakson di sekitar mereka berhenti. Omar diam. Helmnya masih tergeletak di aspal.'),
  cue(38.8, 44.0, 'Dia memungut helmnya, lalu berkata, "Naik, Mas. Saya antar."'),
  cue(44.3, 49.0, 'Mereka tiba di klinik bidan jam sembilan lewat sepuluh. Rapat Omar sudah dimulai.'),
  cue(49.3, 54.0, 'Ponselnya penuh panggilan tak terjawab. Tapi dia justru duduk dengan tenang.'),
  cue(54.3, 59.0, 'Seorang laki-laki pernah meminta wasiat kepada Rasulullah.'),
  cue(59.3, 63.0, 'Beliau menjawab, "Janganlah engkau marah!"'),
  cue(63.3, 67.5, 'Orang itu mengulang permintaannya berkali-kali. Jawabannya tetap sama.'),
  cue(67.8, 74.0, 'Dan beliau bersabda, "Orang kuat bukanlah yang pandai bergulat. Orang kuat adalah yang mampu menguasai dirinya ketika marah."'),
  cue(74.3, 79.0, 'Di kantor, Omar masuk terlambat. Bosnya menatap. Omar tidak membela diri, hanya tersenyum tenang.'),
  cue(79.3, 84.0, 'Seminggu kemudian, sebuah kartu ucapan dan foto bayi tiba di meja Omar.'),
  cue(84.3, 90.0, 'Marahmu cuma lima menit. Tapi tangis orang lain bisa membekas sepanjang hari.'),
];

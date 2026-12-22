function cue(start, end, text) {
  const parts = text.trim().split(' ');
  const step = (end - start) / parts.length;
  return { start, end, words: parts.map((w, i) => ({ text: w, start: start + i * step, end: start + (i + 1) * step })) };
}

export const GUA_SUBTITLES = [
  cue(0.3, 6.0, 'Hujan deras di gunung. Tiga pendaki berlari berteduh ke dalam sebuah gua.'),
  cue(6.3, 11.5, 'Tiba-tiba sebuah batu besar jatuh dan menutup mulut gua. Mereka terjebak dalam gelap.'),
  cue(11.8, 17.5, 'Mereka berkata, tidak ada yang bisa menyelamatkan kita, kecuali berdoa kepada Allah dengan amal-amal baik kita.'),
  cue(17.8, 23.5, 'Yang pertama berdoa, "Ya Allah, aku punya dua orang tua yang sudah renta. Aku tidak pernah mendahulukan siapa pun sebelum mereka minum susu."'),
  cue(23.8, 31.0, 'Suatu malam dia pulang terlambat. Orang tuanya sudah tidur. Dia berdiri semalaman memegang gelas susu, sementara anak-anaknya menangis kelaparan, sampai fajar.'),
  cue(31.3, 36.5, 'Dia berdoa, "Ya Allah, jika aku lakukan itu karena mengharap wajah-Mu, bukakanlah." Batu pun bergeser sedikit.'),
  cue(36.8, 44.0, 'Yang kedua berdoa. Dia pernah punya kesempatan berbuat dosa. Tapi ketika diingatkan agar takut kepada Allah, dia mundur dan pergi.'),
  cue(44.3, 49.5, 'Dia berdoa, "Ya Allah, jika itu karena takut kepada-Mu, bukakanlah lagi." Batu bergeser lagi.'),
  cue(49.8, 57.5, 'Yang ketiga berdoa. Dia pernah mengupah seorang pekerja. Pekerja itu pergi tanpa mengambil upahnya. Dia mengelola upah itu hingga berkembang menjadi kebun dan ternak.'),
  cue(57.8, 64.0, 'Bertahun-tahun kemudian pekerja itu datang menagih. Dia berkata, "Semua yang kamu lihat ini milikmu." Dia memberikan semuanya.'),
  cue(64.3, 69.5, 'Dia berdoa, "Ya Allah, jika itu karena mengharap wajah-Mu, bukakanlah." Batu pun bergeser penuh.'),
  cue(69.8, 75.0, 'Cahaya masuk. Mereka keluar dari gua dengan selamat.'),
  cue(75.3, 81.5, 'Amal yang kita sembunyikan hari ini, bisa jadi penolong di hari tersulit.'),
];

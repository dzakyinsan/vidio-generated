function cue(start, end, text) {
  const parts = text.trim().split(' ');
  const step = (end - start) / parts.length;
  return { start, end, words: parts.map((w, i) => ({ text: w, start: start + i * step, end: start + (i + 1) * step })) };
}

export const GHIBAH_SUBTITLES = [
  cue(0.3, 5.0, 'Kontrak Sugeng tidak diperpanjang. Semuanya mulai dari satu kalimat.'),
  cue(5.3, 9.0, 'Dua bulan sebelumnya, di pantry, Obing berbisik,'),
  cue(9.3, 13.0, '"Sugeng tuh tiap jam empat udah ngilang."'),
  cue(13.3, 18.6, 'Di warkop belakang kantor, kalimat itu tumbuh. "Sugeng makan gaji buta."'),
  cue(18.9, 23.8, 'Di grup WA, tumbuh lagi. "Enak ya, kerja setengah hari."'),
  cue(24.1, 28.0, 'Sampai akhirnya, kalimat itu masuk ke ruangan bos.'),
  cue(28.3, 33.6, '"Saya dengar dari anak-anak, dia memang malas." Dan satu nama dicoret.'),
  cue(33.9, 38.0, 'Yang tidak mereka tahu: ayah Sugeng kena stroke.'),
  cue(38.3, 43.6, 'Dia pulang jam empat, karena jam lima ayahnya harus dimandikan dan disuapi.'),
  cue(43.9, 49.2, 'Dan pekerjaannya, dia selesaikan jam dua pagi, di samping ranjang ayahnya.'),
  cue(49.5, 55.4, 'Di parkiran, Sari bertanya, "Bing, kamu tahu dia dipecat gara-gara omongan siapa?"'),
  cue(55.7, 59.4, '"Tapi kan emang bener dia pulang jam empat!"'),
  cue(59.7, 64.6, 'Empat belas abad lalu, pertanyaan itu sudah pernah ditanyakan kepada Rasulullah.'),
  cue(64.9, 69.2, '"Bagaimana jika yang aku katakan itu memang ada pada saudaraku?"'),
  cue(69.5, 74.6, 'Beliau menjawab, "Jika memang ada padanya apa yang engkau katakan, maka engkau telah menggibahnya.'),
  cue(74.9, 79.0, 'Jika tidak ada, maka engkau telah memfitnahnya."'),
  cue(79.3, 84.0, 'Minggu depannya, di pantry yang sama. "Eh Bing, lu tau nggak si Dimas..."'),
  cue(84.3, 90.0, 'Obing diam lama. "...kopinya enak ya, hari ini."'),
  cue(90.3, 95.0, 'Kalau bohong, itu fitnah. Kalau benar, itu ghibah.'),
  cue(95.3, 100.2, 'Dan kamu tidak pernah tahu, kalimatmu akan berhenti di hidup siapa.'),
];

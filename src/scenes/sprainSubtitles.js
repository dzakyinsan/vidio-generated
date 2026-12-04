function cue(start, end, text) {
  const parts = text.trim().split(/\s+/);
  const step = (end - start) / parts.length;
  return {
    start,
    end,
    words: parts.map((w, i) => ({ text: w, start: start + i * step, end: start + (i + 1) * step })),
  };
}

/** Subtitle karaoke: "Keseleo: Jangan Langsung Diurut!" (80 detik), pemeran: Raka. */
export const SPRAIN_SUBTITLES = [
  cue(0.2, 4.6, 'Niatnya biar sembuh, kakinya malah makin bengkak!'),
  cue(5.0, 9.4, 'Sore itu, Raka sedang asyik main sepak bola.'),
  cue(9.6, 13.8, 'Saat melompat, kakinya mendarat miring. Krek!'),
  cue(14.0, 18.4, 'Pergelangan kakinya langsung nyeri dan mulai membengkak.'),
  cue(18.6, 23.0, 'Temannya bilang, "Sini, diurut saja biar cepat sembuh!"'),
  cue(23.2, 25.6, 'Eits, tunggu dulu!'),
  cue(25.8, 30.4, 'Saat keseleo, ligamen penahan sendi teregang atau robek.'),
  cue(30.6, 35.4, 'Pembuluh darah kecil ikut pecah, muncul bengkak dan memar.'),
  cue(35.6, 40.8, 'Kalau diurut atau dipanaskan, perdarahan dan bengkak bisa makin parah.'),
  cue(41.0, 45.4, 'Robekan ligamennya pun bisa semakin lebar.'),
  cue(45.6, 50.2, 'Lakukan ini. Pertama, istirahatkan kaki, jangan dipaksa jalan.'),
  cue(50.4, 55.8, 'Kedua, kompres es yang dibungkus kain, lima belas sampai dua puluh menit.'),
  cue(56.0, 60.2, 'Ketiga, balut dengan perban elastis, jangan terlalu kencang.'),
  cue(60.4, 64.4, 'Keempat, tinggikan kaki di atas posisi jantung.'),
  cue(64.6, 70.6, 'Segera ke dokter kalau tidak bisa menapak, bentuknya berubah, atau mati rasa.'),
  cue(70.8, 75.4, 'Ingat, keseleo itu diistirahatkan, bukan diurut!'),
  cue(75.6, 79.4, 'Follow untuk tips kesehatan lainnya!'),
];

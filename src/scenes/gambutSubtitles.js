function cue(start, end, text) {
  const parts = text.trim().split(' ');
  const step = (end - start) / parts.length;
  return { start, end, words: parts.map((w, i) => ({ text: w, start: start + i * step, end: start + (i + 1) * step })) };
}

/** Subtitle karaoke: "Apinya Sudah Padam, Kok Asapnya Masih Keluar?" (kebakaran gambut), pemeran: Pak Jaya. */
export const GAMBUT_SUBTITLES = [
  cue(0.2, 4.8, 'Apinya sudah padam, tapi kenapa asapnya masih keluar dari tanah?'),
  cue(5.0, 9.4, 'Inilah lahan gambut. Kebakarannya bisa bertahan berbulan-bulan.'),
  cue(9.6, 14.8, 'Gambut adalah sisa daun, kayu, dan akar yang tidak membusuk sempurna.'),
  cue(15.0, 20.0, 'Karena terus terendam air, sisanya menumpuk selama ribuan tahun.'),
  cue(20.2, 24.8, 'Saat basah, gambut seperti spons raksasa yang sulit terbakar.'),
  cue(25.0, 30.0, 'Tapi ketika kanal digali, airnya mengalir keluar dan gambut mengering.'),
  cue(30.2, 34.8, 'Gambut kering berubah menjadi tumpukan bahan bakar yang tebal.'),
  cue(35.0, 40.0, 'Api masuk ke dalam tanah, lalu membara pelan tanpa nyala.'),
  cue(40.2, 45.2, 'Oksigennya sedikit, tapi panasnya terperangkap, sehingga bara terus hidup.'),
  cue(45.4, 50.6, 'Disiram dari atas, permukaannya tampak padam, tapi bara di bawah masih menyala.'),
  cue(50.8, 56.0, 'Bara bisa merambat diam-diam, lalu muncul lagi di tempat lain.'),
  cue(56.2, 61.4, 'Kuncinya, jaga gambut tetap basah dengan sekat kanal dan sumur bor.'),
  cue(61.6, 67.4, 'Cara membuat sekat kanal. Pertama, tancapkan tiang kayu yang kuat di dalam kanal.'),
  cue(67.6, 73.4, 'Kedua, susun dua dinding papan, lapisi kain kedap, lalu isi karung tanah.'),
  cue(73.6, 79.4, 'Ketiga, sisakan celah pelimpah, supaya air berlebih lewat dan sekat tidak jebol.'),
  cue(79.6, 84.6, 'Air pun tertahan, muka air tanah naik, dan gambut kembali basah.'),
  cue(84.8, 91.2, 'Lalu sumur bor. Tanah dibor sampai menemukan sumber air, kemudian dipasang pipa.'),
  cue(91.4, 97, 'Saat kemarau atau muncul api, air dipompa untuk membasahi gambut dan mematikan bara.'),
  cue(97.2, 102, 'Jangan membakar lahan. Segera laporkan kalau melihat asap.'),
  cue(102.2, 105.4, 'Follow untuk fakta menarik lainnya!'),
];

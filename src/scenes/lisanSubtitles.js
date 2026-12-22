function cue(start, end, text) {
  const parts = text.trim().split(' ');
  const step = (end - start) / parts.length;
  return { start, end, words: parts.map((w, i) => ({ text: w, start: start + i * step, end: start + (i + 1) * step })) };
}

/** Subtitle karaoke: "Rajin Salat, Tapi Lidahnya...", satu cue per baris naskah voiceover. */
export const LISAN_SUBTITLES = [
  cue(0.3, 4.6, 'Lima menit yang lalu, Bu Tini menangis saat berdoa.'),
  cue(4.9, 11.0, 'Baru tiga langkah keluar dari masjid, dia berbisik, "Eh, udah tahu belum? Anaknya Bu Siti itu..."'),
  cue(11.3, 15.6, 'Subuhnya di masjid. Paginya, gosip di tukang sayur.'),
  cue(15.9, 20.2, 'Senin dia puasa. Sorenya, nyindir orang di status WA.'),
  cue(20.5, 26.8, 'Dia rajin sedekah. Tapi selalu bilang, "Saya mah bisa sedekah. Nggak kayak sebelah."'),
  cue(27.1, 33.6, 'Sementara itu, gorengan Bu Siti tidak laku lagi. Semua percaya gosip, katanya dia pakai minyak bekas.'),
  cue(33.9, 39.4, 'Malam itu anaknya bertanya, "Bu, kenapa teman-teman nggak boleh main sama aku lagi?"'),
  cue(39.7, 45.0, 'Bu Siti cuma tersenyum. Dia baru menangis, setelah anaknya tertidur.'),
  cue(45.3, 50.6, 'Di pengajian berikutnya, Bu Tini duduk paling depan. Lalu ustazah bercerita.'),
  cue(50.9, 60.6, 'Rasulullah pernah ditanya tentang seorang wanita yang rajin salat malam, rajin puasa, rajin sedekah. Tapi dia menyakiti tetangganya dengan lisannya.'),
  cue(60.9, 66.6, 'Beliau menjawab, tidak ada kebaikan padanya. Dia termasuk penghuni neraka.'),
  cue(66.9, 69.6, 'Senyum Bu Tini hilang.'),
  cue(69.9, 74.2, 'Besok paginya, dia berdiri lama di depan lapak Bu Siti.'),
  cue(74.5, 79.6, '"Bu, gorengannya saya borong semua. Dan... maafin saya."'),
  cue(79.9, 84.4, 'Bu Siti tersenyum. "Saya udah maafin dari kemarin, Bu."'),
  cue(84.7, 88.8, 'Mungkin yang perlu kita jaga bukan cuma salat kita.'),
  cue(89.1, 93.4, 'Tapi juga, apa yang kita ucapkan setelah salam.'),
];

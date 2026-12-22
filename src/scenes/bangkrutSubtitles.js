function cue(start, end, text) {
  const parts = text.trim().split(' ');
  const step = (end - start) / parts.length;
  return { start, end, words: parts.map((w, i) => ({ text: w, start: start + i * step, end: start + (i + 1) * step })) };
}

/** Subtitle karaoke: "Orang yang Bangkrut di Akhirat", satu cue per baris naskah voiceover. */
export const BANGKRUT_SUBTITLES = [
  cue(0.3, 4.2, 'Bayangkan, kamu mengumpulkan pahala selama empat puluh tahun.'),
  cue(4.5, 7.8, 'Lalu semuanya habis, dalam satu hari.'),
  cue(8.1, 13.6, 'Bu Haji Ratna rajin tahajud. Umrah tiga kali. Kurban sapi tiap tahun.'),
  cue(13.9, 19.0, 'Dia tersenyum, "Alhamdulillah. Kayaknya surga saya udah aman."'),
  cue(19.3, 24.4, 'Tapi di rumah, dia membentak Mbak Yuni, pembantunya. "Dasar bodoh!"'),
  cue(24.7, 29.8, 'Saat cincinnya hilang, dia menuduh Yuni mencuri, di depan semua tamu.'),
  cue(30.1, 34.0, 'Gaji Yuni dipotong dua bulan.'),
  cue(34.3, 39.6, 'Seminggu kemudian, cincin itu ketemu. Di tasnya sendiri.'),
  cue(39.9, 44.8, 'Bu Haji diam saja. Dan Yuni pulang kampung sebagai pencuri.'),
  cue(45.1, 51.6, 'Rasulullah bertanya kepada para sahabat, "Tahukah kalian, siapa orang yang bangkrut?"'),
  cue(51.9, 60.4, 'Dia yang datang di hari kiamat membawa salat, puasa, dan zakat. Tapi pernah mencaci, menuduh, dan memakan harta orang lain.'),
  cue(60.7, 66.6, 'Maka pahalanya diberikan, satu per satu, kepada orang yang dia zalimi.'),
  cue(66.9, 73.8, 'Jika pahalanya habis sebelum semuanya lunas, dosa mereka dipikulkan kepadanya. Lalu dia dilemparkan ke neraka.'),
  cue(74.1, 77.6, '"Tapi... saya kan rajin ibadah..."'),
  cue(77.9, 82.4, 'Bu Haji terbangun di atas sajadah. Ternyata, masih Subuh.'),
  cue(82.7, 87.6, 'Dengan tangan gemetar, dia menelepon. "Halo, Yun... Ibu mau minta maaf."'),
  cue(87.9, 91.6, 'Selagi masih bisa minta maaf, mintalah.'),
  cue(91.9, 96.6, 'Karena di sana, kita tidak bisa membayar dengan uang.'),
];

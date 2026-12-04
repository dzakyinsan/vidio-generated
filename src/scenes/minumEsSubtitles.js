function cue(start, end, text) {
  const parts = text.trim().split(' ');
  const step = (end - start) / parts.length;
  return { start, end, words: parts.map((w, i) => ({ text: w, start: start + i * step, end: start + (i + 1) * step })) };
}

/** Subtitle karaoke: "Mitos: Habis Olahraga Minum Es Bikin Jantung Berhenti", pemeran: Beni dan Tono. */
export const MINUMES_SUBTITLES = [
  cue(0.2, 5.4, 'Habis lari, Beni mau meneguk air es. Jangan, nanti jantungmu berhenti!'),
  cue(5.7, 10.4, 'Banyak orang percaya, air dingin membuat jantung kaget lalu berhenti mendadak.'),
  cue(10.7, 12, 'Benarkah begitu?'),
  cue(12.3, 14.8, 'Untuk orang sehat, itu mitos!'),
  cue(15.1, 20.4, 'Air es tidak masuk ke jantung. Ia turun lewat kerongkongan menuju lambung.'),
  cue(20.7, 23.4, 'Di sana, tubuh segera menghangatkannya.'),
  cue(23.7, 29.4, 'Minuman sejuk justru membantu mendinginkan tubuh, dan membuat kita mau minum lebih banyak.'),
  cue(29.7, 34.8, 'Tapi ada catatan. Kerongkongan letaknya tepat di belakang serambi kiri jantung.'),
  cue(35.1, 40.8, 'Pada sebagian kecil orang, minuman sangat dingin bisa memicu irama jantung tidak teratur.'),
  cue(41.1, 45.8, 'Kalau jantungmu berdebar tidak karuan setelah minum es, periksakan ke dokter.'),
  cue(46.1, 50.6, 'Cara minum yang aman: tenangkan napas, lalu teguk sedikit demi sedikit.'),
  cue(50.9, 54.4, 'Pilih air putih, dingin atau tidak, sesuai kenyamananmu.'),
  cue(54.7, 60, 'Nyeri dada, pingsan, atau sesak berat saat olahraga? Berhenti dan cari pertolongan!'),
  cue(60.3, 64.8, 'Jadi, jangan cuma takut es. Cukup minum dan kenali tubuhmu!'),
];

function cue(start, end, text) {
  const parts = text.trim().split(/\s+/);
  const step = (end - start) / parts.length;
  return {
    start,
    end,
    words: parts.map((w, idx) => ({
      text: w,
      start: start + idx * step,
      end: start + (idx + 1) * step,
    })),
  };
}

/**
 * Subtitle karaoke sinkron presisi dengan voiceover-water-filter.mp3 (69.33 detik -> 70s).
 */
export const WATER_FILTER_SUBTITLES = [
  // Babak 1 — Burhan Menemukan Air Tanah (0.0 - 13.0s)
  cue(0.0, 3.1, "Burhan sedang mencari sumber air bersih untuk rumahnya."),
  cue(3.2, 6.2, "Akhirnya ia berhasil menemukan sumber air tanah!"),
  cue(6.3, 9.2, "Awalnya air keluar jernih dan segar."),
  cue(9.3, 13.0, "Tapi beberapa lama kemudian, airnya berubah jadi kuning!"),
  // Babak 2 — Sumber Masalah: Tanah Kuning (13.1 - 29.8s)
  cue(13.1, 17.6, "Kenapa bisa begitu? Ternyata sumber masalahnya ada di bawah tanah."),
  cue(17.7, 22.8, "Air sumur Burhan mengalir melewati lapisan tanah kuning yang kaya zat besi dan mangan."),
  cue(22.9, 29.8, "Begitu air naik dan kena udara, zat besi teroksidasi—membuat air jadi kuning keruh dan bau besi!"),
  // Babak 3 — Solusi: Filter Air & 4 Lapisan (30.0 - 57.6s)
  cue(30.0, 34.4, "Solusinya, Burhan memasang tabung filter air di jalur pipa sumurnya."),
  cue(34.5, 37.3, "Lalu bagaimana cara kerja filter air di dalamnya?"),
  cue(37.4, 42.6, "Pertama, air kuning melewati pasir silika untuk menyaring lumpur dan kotoran kasar."),
  cue(42.7, 47.4, "Kedua, lapisan mangan dan zeolit mengikat zat besi penyebab warna kuning."),
  cue(47.5, 52.6, "Ketiga, karbon aktif menyerap bau besi, warna sisa, dan zat organik."),
  cue(52.7, 57.6, "Terakhir, kerikil halus menahan media agar air keluar benar-benar bersih!"),
  // Babak 4 — Hasil & Penutup (57.7 - 69.3s)
  cue(57.7, 62.6, "Hasilnya? Dari keran Burhan kini mengalir air yang bening kristal dan bebas bau."),
  cue(62.7, 66.5, "Air tanah kuning pun kembali aman untuk kebutuhan sehari-hari!"),
  cue(66.6, 69.3, "Follow untuk fakta sains dan teknik lainnya!"),
];

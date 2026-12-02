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
 * Subtitle karaoke: "Kenapa Kabel Ekstensi Tidak Boleh Disambung Bertumpuk?" (80 detik).
 *
 * Alur:
 *  0.0 - 15.6s : Bimo menyambung ekstensi ke ekstensi, semua alat dicolok, colokan panas, bau hangus, percikan
 * 15.8 - 19.6s : FREEZE "STOP! Jangan bertumpuk!"
 * 19.8 - 39.6s : Mode X-ray: semua arus lewat colokan pertama, jumlah watt, batas kabel, panas = I²R
 * 39.8 - 47.6s : Makro colokan: kontak longgar -> titik panas -> percikan (arcing)
 * 47.8 - 51.4s : MCB rumah tidak mendeteksi panas di colokan
 * 51.6 - 73.8s : Cara aman: alat besar ke stop kontak dinding, jangan bertumpuk, cek label, SNI, matikan MCB
 * 74.0 - 80.0s : Ringkasan + ajakan follow
 */
export const EXTENSION_CORD_SUBTITLES = [
  // Babak 1 — Cerita (0 - 15.6s)
  cue(0.1, 3.4, "Bimo lagi siap-siap main game di kamarnya."),
  cue(3.6, 6.8, "Colokan kurang? Gampang, sambung aja ekstensi ke ekstensi..."),
  cue(7.0, 10.2, "Rice cooker, teko listrik, setrika, dispenser, semua dicolok jadi satu!"),
  cue(10.4, 13.4, "Tapi lama-lama tercium bau hangus... colokannya panas!"),
  cue(13.6, 15.6, "Cetar! Muncul percikan api!"),
  // Babak 2 — Freeze
  cue(15.8, 19.6, "STOP! Jangan pernah menyambung kabel ekstensi bertumpuk!"),
  // Babak 3 — X-ray (19.8 - 39.6s)
  cue(19.8, 23.4, "Kenapa berbahaya? Yuk kita lihat pakai mode X-ray."),
  cue(23.6, 27.6, "Listrik untuk semua alat ternyata lewat satu jalur yang sama: colokan pertama di dinding."),
  cue(27.8, 31.6, "Kalau dijumlah, semua alat ini butuh sekitar 2.450 watt, atau 11 ampere!"),
  cue(31.8, 35.4, "Padahal banyak kabel ekstensi cuma kuat 10 ampere, sekitar 2.200 watt."),
  cue(35.6, 39.6, "Arus berlebih bikin kabel panas. Arus naik dua kali, panasnya naik empat kali lipat!"),
  // Babak 4 — Makro colokan (39.8 - 47.6s)
  cue(39.8, 43.6, "Setiap sambungan colokan juga punya hambatan. Makin bertumpuk, makin banyak titik panas."),
  cue(43.8, 47.6, "Kalau kontaknya longgar, muncul percikan listrik yang bisa melelehkan plastik dan memicu kebakaran."),
  // Babak 5 — MCB
  cue(47.8, 51.4, "Dan MCB di rumah sering tidak mendeteksi panas di colokan seperti ini."),
  // Babak 6 — Cara aman (51.6 - 73.8s)
  cue(51.6, 55.0, "Jadi, apa yang aman? Pertama, alat berdaya besar colok langsung ke stop kontak dinding."),
  cue(55.2, 58.6, "Satu stop kontak untuk satu alat besar, seperti setrika, rice cooker, atau teko listrik."),
  cue(58.8, 62.2, "Kedua, jangan pernah sambung ekstensi ke ekstensi lain."),
  cue(62.4, 66.0, "Ketiga, cek label kapasitasnya. Jumlah watt semua alat tidak boleh melebihi batas."),
  cue(66.2, 69.8, "Pakai kabel ekstensi ber-SNI yang tebal, dan jangan dipakai dalam keadaan tergulung."),
  cue(70.0, 73.8, "Kalau sudah berasap, matikan MCB dulu. Jangan langsung dipegang, apalagi disiram air!"),
  // Babak 7 — Penutup
  cue(74.0, 77.0, "Ingat: satu stop kontak, jangan bertumpuk!"),
  cue(77.2, 79.6, "Follow untuk tips keselamatan lainnya!"),
];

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
 * Subtitle karaoke singkat & punchy:
 * "Kenapa Lantai Keramik Kamar Menggelembung, Terangkat & Keluar Debu Saat Diinjak?" (72 detik).
 */
export const TILE_POPPING_SUBTITLES = [
  // Babak 1 — Kondisi Awal & Gejala Debu (0.0 - 13.5s)
  cue(0.1, 3.6, "Awalnya lantai keramik kamar kelihatan rapi dan rata."),
  cue(3.8, 7.2, "Tapi begitu diinjak, kok bunyi kopong..."),
  cue(7.4, 10.6, "dan tiba-tiba keluar debu halus dari sela nat?!"),
  cue(10.8, 13.4, "Hati-hati—itu tanda lantai mau terangkat!"),
  // Babak 2A — Penyebab 1: Rongga Kopong & Debu Semen (13.6 - 25.0s)
  cue(13.8, 17.6, "Penyebab pertama: adukan semen di bawah keramik tidak rata."),
  cue(17.8, 21.6, "Pemasangan sistem totol menyisakan rongga udara kopong di bawahnya."),
  cue(21.8, 24.9, "Semen yang kering dan rapuh hancur jadi debu—lalu terpompa keluar setiap kali diinjak!"),
  // Babak 2B — Penyebab 2: Pemuaian Panas & Nat Terlalu Rapat (25.1 - 35.8s)
  cue(25.3, 29.0, "Penyebab kedua: suhu ruangan yang berubah membuat keramik memuai."),
  cue(29.2, 32.8, "Karena jarak nat terlalu rapat, keramik saling mendorong ke samping."),
  cue(33.0, 35.7, "Tekanan terus menumpuk tanpa punya ruang gerak..."),
  // Babak 3 — Dampak Popping (36.0 - 45.5s)
  cue(36.2, 39.2, "Krak! Keramik akhirnya menggelembung dan terangkat ke atas!"),
  cue(39.4, 42.6, "Fenomena ini disebut tile popping—sering bikin kaget karena bunyinya keras."),
  cue(42.8, 45.4, "Kalau dibiarkan, keramik bisa pecah dan melukai kaki."),
  // Babak 4 — Solusi Teknis Detail (45.6 - 72.0s)
  cue(45.8, 49.4, "Solusinya, bongkar keramik yang terangkat dan bersihkan seluruh debu semen."),
  cue(49.6, 54.0, "Gunakan semen perekat khusus keramik yang fleksibel, bukan adukan biasa."),
  cue(54.2, 57.6, "Oleskan merata full-bed memakai roskam bergerigi agar nol persen kopong!"),
  cue(57.8, 61.6, "Beri jarak nat minimal 2 sampai 3 milimeter memakai spacer."),
  cue(61.8, 65.0, "Lalu isi dengan nat fleksibel supaya keramik punya ruang muai aman."),
  cue(65.2, 67.8, "Hasilnya? Lantai kembali rata, kokoh, dan bebas debu!"),
  cue(68.0, 71.4, "Follow untuk fakta bangunan menarik lainnya!"),
];

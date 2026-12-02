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
 * Subtitle sinkron persis dengan voiceover-ev-car.mp3 (94.85 detik):
 * 0.0-17.6s : Intro mobil melaju senyap tanpa asap & knalpot -> intip bagian dalam
 * 18.1-25.0s: Bedah sasis rata di lantai dasar (skateboard chassis)
 * 25.3-41.0s: Battery Pack Lithium-ion, sel DC, cooling zig-zag & chip BMS
 * 41.2-55.8s: Kabel oranye -> Inverter (DC -> AC 3 fasa & atur daya pedal gas)
 * 56.1-78.0s: Motor Listrik (tanpa busi/piston/ledakan -> stator -> rotor -> gear reduksi)
 * 78.2-87.5s: Regenerative braking (ngerem = ngecas baterai)
 * 87.6-94.8s: Penutup harmoni listrik & magnet
 */
export const EV_CAR_SUBTITLES = [
  cue(0.1, 3.0, "Sebuah mobil listrik melaju mulus di jalan raya."),
  cue(3.3, 7.6, "Tanpa deru mesin, tanpa asap, bahkan tanpa knalpot sama sekali."),
  cue(7.9, 11.4, "Tapi tenaganya tetap kencang dan tarikannya responsif."),
  cue(11.5, 17.6, "Lalu, apa sebenarnya yang menggerakkan mobil ini? Yuk kita intip bagian dalamnya sambil mobil tetap melaju."),
  cue(18.1, 24.9, "Berbeda dari mobil bensin yang mesinnya menumpuk di depan, seluruh penggerak mobil listrik justru tersusun rata di lantai dasar."),
  cue(25.3, 30.0, "Pertama: ada Battery Pack Lithium-ion raksasa di seluruh kolong mobil."),
  cue(30.1, 34.0, "Di dalamnya tersusun ribuan sel baterai penghasil listrik arus searah (DC),"),
  cue(34.3, 41.0, "lengkap dengan pipa cairan pendingin zig-zag dan chip BMS penjaga suhu supaya baterai tetap dingin dan aman."),
  cue(41.2, 46.2, "Kedua: arus DC bertegangan tinggi mengalir lewat kabel oranye menuju Inverter."),
  cue(46.3, 50.8, "Inverter inilah otaknya—ia mengubah listrik DC menjadi arus AC tiga fasa,"),
  cue(50.9, 55.8, "sekaligus mengatur besar-kecilnya tenaga sesuai seberapa dalam pedal gas diinjak."),
  cue(56.1, 61.5, "Ketiga: listrik masuk ke Motor Listrik. Di sini nggak ada busi, piston, atau ledakan bensin."),
  cue(61.6, 66.8, "Arus tiga fasa membuat lilitan tembaga Stator menghasilkan medan magnet berputar,"),
  cue(66.9, 71.3, "yang langsung memaksa Rotor bermagnet di tengah ikut berputar seketika!"),
  cue(71.4, 78.0, "Putaran lalu diteruskan lewat gigi reduksi tunggal langsung ke as roda—makanya tarikan mobil listrik langsung instan!"),
  cue(78.2, 87.5, "Uniknya, saat mobil mengerem atau melepas gas, motor berbalik fungsi menjadi generator—mengubah gerak roda menjadi listrik yang mengisi ulang baterai kembali!"),
  cue(87.6, 91.8, "Jadi, tanpa bensin dan pembakaran, cukup harmoni antara listrik dan magnet."),
  cue(92.0, 94.7, "Follow untuk bedah teknologi seru lainnya!"),
];

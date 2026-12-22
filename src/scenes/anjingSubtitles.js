function cue(start, end, text) {
  const parts = text.trim().split(' ');
  const step = (end - start) / parts.length;
  return { start, end, words: parts.map((w, i) => ({ text: w, start: start + i * step, end: start + (i + 1) * step })) };
}

export const ANJING_SUBTITLES = [
  cue(0.3, 6.0, 'Malam itu, Omar merasa dosanya terlalu banyak. Dia berpikir, Allah tidak mungkin mengampuninya.'),
  cue(6.3, 10.5, 'Lalu dia teringat sebuah kisah dari zaman Bani Israil.'),
  cue(10.8, 18.0, 'Siang yang terik. Di tepi sebuah sumur, seekor anjing berputar-putar, lidahnya menjulur, hampir mati kehausan.'),
  cue(18.3, 23.0, 'Lewat seorang wanita yang dikenal berdosa besar. Orang-orang menjauh darinya.'),
  cue(23.3, 26.0, 'Tapi dia berhenti, dan melihat anjing itu.'),
  cue(26.3, 32.0, 'Tidak ada timba. Maka dia melepas sepatunya, turun ke sumur, dan mengisinya dengan air.'),
  cue(32.3, 35.5, 'Lalu dia naik, sambil menggigit sepatu itu.'),
  cue(35.8, 40.0, 'Anjing itu minum dengan lahap. Ekornya bergoyang.'),
  cue(40.3, 45.5, 'Rasulullah bersabda, Allah mengampuni dosa wanita itu karena perbuatannya.'),
  cue(45.8, 51.5, 'Omar tertegun. Siang berikutnya, di parkiran yang panas, dia melihat seekor anjing kehausan.'),
  cue(51.8, 56.5, 'Dia membeli sebotol air, lalu menuangkannya ke sebuah wadah.'),
  cue(56.8, 61.0, 'Anjing itu minum sampai puas. Omar tersenyum lega.'),
  cue(61.3, 66.0, 'Para sahabat bertanya, "Apakah kami mendapat pahala dalam berbuat baik kepada hewan?"'),
  cue(66.3, 72.5, 'Beliau menjawab, "Pada setiap makhluk hidup yang berhati basah, ada pahala."'),
  cue(72.8, 76.5, 'Jangan remehkan kebaikan kecil.'),
  cue(76.8, 82.0, 'Bisa jadi, itulah kebaikan yang Allah syukuri.'),
];

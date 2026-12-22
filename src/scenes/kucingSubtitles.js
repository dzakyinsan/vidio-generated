function cue(start, end, text) {
  const parts = text.trim().split(' ');
  const step = (end - start) / parts.length;
  return { start, end, words: parts.map((w, i) => ({ text: w, start: start + i * step, end: start + (i + 1) * step })) };
}

export const KUCING_SUBTITLES = [
  cue(0.3, 5.5, 'Siang itu, Omar lewat di samping sebuah gudang ruko yang tertutup. Tiba-tiba, dia mendengar suara mengeong dari dalam.'),
  cue(5.8, 10.5, 'Dia berhenti. Lalu dia teringat sebuah hadits tentang seekor kucing.'),
  cue(10.8, 16.5, 'Rasulullah bersabda, seorang wanita disiksa karena seekor kucing yang dia kurung.'),
  cue(16.8, 22.5, 'Dia mengunci kucing itu di dalam ruangan. Kucing itu mengeong, memohon untuk dilepaskan.'),
  cue(22.8, 29.0, 'Hari berganti hari. Mangkuknya kosong. Kucing itu semakin lemas. Tapi wanita itu tidak peduli.'),
  cue(29.3, 36.5, 'Dia tidak memberinya makan. Dia tidak memberinya minum. Dan dia tidak melepaskannya, agar bisa mencari serangga di bumi.'),
  cue(36.8, 42.5, 'Kucing itu akhirnya mati, dan wanita itu disiksa karenanya.'),
  cue(42.8, 47.5, 'Omar tersentak. Dia berlari memanggil penjaga ruko.'),
  cue(47.8, 53.0, 'Pintu gudang dibuka. Seekor kucing kurus keluar dengan langkah goyah.'),
  cue(53.3, 58.5, 'Omar membeli makanan dan air. Kucing itu makan dengan lahap.'),
  cue(58.8, 63.5, 'Setelah kenyang, dia mengusapkan kepalanya ke kaki Omar.'),
  cue(63.8, 68.5, 'Hewan kecil pun punya hak atas kita.'),
  cue(68.8, 74.0, 'Jangan sampai karena kelalaian kita, ada yang menderita.'),
];

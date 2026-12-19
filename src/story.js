export const FPS = 24;

export const SCENES = [
  {
    id: 'kamar-tiga-belas',
    label: 'Anak kos baru',
    kicker: 'KOS BARU, MASALAH BARU',
    narration: 'Dodi baru pindah ke Kos Melati, kamar tiga belas. Katanya murah, sepi, dan penghuni lamanya jarang kelihatan.',
    duration: 7,
    accent: '#72e2df',
  },
  {
    id: 'ketukan-jam-dua',
    label: 'Ketukan jam dua',
    kicker: 'TOK… TOK… TOK…',
    narration: 'Malam ketiga, jam dua pagi, lemarinya berbunyi. Dodi pura-pura berani, tapi selimutnya ditarik sampai hidung.',
    duration: 8,
    accent: '#b79aff',
  },
  {
    id: 'sosok-putih',
    label: 'Sosok di lemari',
    kicker: 'JANGAN DITOLEH!',
    narration: 'Pintu lemari terbuka sendiri. Sosok putih melayang keluar sambil berbisik, Dodi… keluar…',
    duration: 8,
    accent: '#75d8ff',
  },
  {
    id: 'tawar-kamar',
    label: 'Tawar-menawar hantu',
    kicker: 'BERANI KARENA KOS MAHAL',
    narration: 'Dodi gemetar, tapi masih sempat berpikir. Kalau mau kamar ini, bayar setengah uang kos!',
    duration: 8,
    accent: '#ffd65a',
  },
  {
    id: 'password-wifi',
    label: 'Permintaan hantu',
    kicker: 'PLOT TWIST',
    narration: 'Hantunya berhenti, lalu garuk kepala. Bukan kamar, Dod. Gue cuma mau minta password wifi.',
    duration: 8,
    accent: '#ff8ca0',
  },
  {
    id: 'hantu-live',
    label: 'Hantu mau live',
    kicker: 'HANTU JUGA BUTUH KUOTA',
    narration: 'Dodi lega dan menulis password. Tapi dia penasaran, hantu kok butuh wifi? Rini menjawab, buat live streaming.',
    duration: 8,
    accent: '#72e2b0',
  },
  {
    id: 'hantu-hits',
    label: 'Hantu paling hits',
    kicker: 'PENGHUNI LAMA, KONTEN BARU',
    narration: 'Sejak malam itu, Rini jadi hantu paling hits. Penontonnya ribuan, padahal kameranya masih sering tembus tembok.',
    duration: 7,
    accent: '#ffcf5c',
  },
  {
    id: 'nonton-horor',
    label: 'Nonton horor bareng',
    kicker: 'ENDING YANG TIDAK TERDUGA',
    narration: 'Sekarang mereka nonton film horor bareng. Baru opening saja Rini sudah sembunyi. Lah, hantunya yang takut!',
    duration: 6,
    accent: '#75d8ff',
  },
];

export const TOTAL_DURATION = SCENES.reduce((sum, scene) => sum + scene.duration, 0);

function wordWeight(word) {
  const clean = word.replace(/[.,!?…:“”]/g, '');
  return Math.max(0.65, clean.length * 0.095 + (/[.,!?…]/.test(word) ? 0.28 : 0));
}

export function createTimeline(measured = []) {
  let cursor = 0;
  const scenes = SCENES.map((scene, index) => {
    const speechStart = cursor + 0.55;
    const speechDuration = Math.min(
      measured[index]?.speechDuration ?? scene.duration - 1.4,
      scene.duration - 0.8,
    );
    const words = scene.narration.split(/\s+/).filter(Boolean);
    const weights = words.map(wordWeight);
    const totalWeight = weights.reduce((sum, value) => sum + value, 0);
    let wordCursor = speechStart;
    const captions = words.map((text, wordIndex) => {
      const duration = (weights[wordIndex] / totalWeight) * speechDuration;
      const word = { text, start: wordCursor, end: wordCursor + duration };
      wordCursor += duration;
      return word;
    });
    const result = {
      ...scene,
      index,
      start: cursor,
      end: cursor + scene.duration,
      speechStart,
      speechDuration,
      captions,
    };
    cursor += scene.duration;
    return result;
  });
  return { duration: TOTAL_DURATION, scenes };
}

export function sceneIndexAt(timeline, time) {
  const index = timeline.scenes.findIndex((scene) => time < scene.end);
  return index === -1 ? timeline.scenes.length - 1 : Math.max(0, index);
}

export const FPS = 24;

export const SCENES = [
  {
    id: 'jago-nagih',
    label: 'Jago nagih',
    kicker: 'KENALAN DULU',
    narration: 'Di Kampung Sukamaju, Bang Juki paling ditakuti. Bukan karena galak, tetapi karena hafal semua utang warga.',
    duration: 7,
    accent: '#ffd447',
  },
  {
    id: 'kardus-mi',
    label: 'Kardus mi instan',
    kicker: 'PAGI YANG TENANG…',
    narration: 'Pagi itu, Pak Mimin datang membawa kardus mi instan. Mukanya tenang, sandalnya justru yang bergetar.',
    duration: 8,
    accent: '#ff8b4a',
  },
  {
    id: 'bunga-motor',
    label: 'Bunga seharga motor',
    kicker: 'KOK BISA?!',
    narration: 'Bang, saya mau bayar utang. Tapi kenapa bunganya sekarang seharga sepeda motor?',
    duration: 8,
    accent: '#ff5b68',
  },
  {
    id: 'parkir-hati',
    label: 'Parkir di hati',
    kicker: 'ALASAN LEVEL DEWA',
    narration: 'Juki tertawa. Itu bukan bunga, Mim. Itu biaya parkir, karena bapak sudah lama parkir di hati saya.',
    duration: 8,
    accent: '#b78cff',
  },
  {
    id: 'bayar-tunai',
    label: 'Bayar tunai',
    kicker: 'WARGA MENONTON',
    narration: 'Warga mulai berkumpul. Mimin mengangguk, lalu mendorong kardusnya. Baiklah, saya bayar tunai.',
    duration: 8,
    accent: '#55d9c0',
  },
  {
    id: 'kardus-dibuka',
    label: 'Isi kardus terbongkar',
    kicker: 'BUKAN UANG!',
    narration: 'Begitu kardus dibuka, isinya bukan uang. Isinya ratusan bon utang Bang Juki sendiri!',
    duration: 8,
    accent: '#ffd447',
  },
  {
    id: 'raja-bon',
    label: 'Raja bon kampung',
    kicker: 'PLOT TWIST',
    narration: 'Ternyata Juki berutang mi, kopi, gula, bahkan utang sandal kepada seluruh kampung!',
    duration: 7,
    accent: '#ff5b68',
  },
  {
    id: 'kami-yang-nagih',
    label: 'Sekarang siapa yang nagih?',
    kicker: 'GANTIAN, BANG!',
    narration: 'Mimin tersenyum. Sekarang siapa yang nagih? Semua warga menjawab, Kami!',
    duration: 6,
    accent: '#55d9c0',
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

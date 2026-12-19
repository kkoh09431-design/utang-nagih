# Utang Nagih

Animasi komedi vertikal 9:16 tentang Bang Juki, rentenir Kampung Sukamaju yang ternyata menyimpan rahasia besar: dia berutang ke seluruh kampung.

## Putar demo

Buka `index.html` lewat pratinjau web, atau jalankan server lokal:

```bash
npm run dev
```

Lalu buka `http://localhost:5173`. Animasi tidak berputar otomatis; tekan tombol putar. Pratinjau memakai `speechSynthesis` dengan suara Indonesia yang tersedia di perangkat.

## Isi

- Kanvas asli **1080×1920**, durasi **60 detik**, **24 fps**.
- Delapan adegan dengan karakter kartun orisinal dan plot twist.
- Captions pop per kata yang mengikuti timing narasi.
- Narasi bahasa Indonesia, musik orisinal, dan efek suara.
- Renderer deterministik berbasis Playwright + FFmpeg; bukan rekaman layar.

## Render MP4 lokal

Prasyarat: Node.js 20+, Python 3, FFmpeg, dan koneksi internet untuk membuat voice-over pada render pertama.

```bash
python -m pip install gTTS==2.5.4 "edge-tts>=6.1,<8"
npm install
npx playwright install chromium
npm run render
```

Voice-over memakai `id-ID-ArdiNeural` lewat edge-tts, dengan gTTS sebagai cadangan (`scripts/tts.py`). Suara lain bisa dipilih dengan `TTS_VOICE=id-ID-GadisNeural npm run render`.

Hasilnya tersimpan di:

```text
output/utang-nagih-tiktok.mp4
```

Spesifikasi ekspor: H.264, AAC 192 kbps, 1080×1920, 24 fps, sekitar 60 detik. Voice-over yang diunduh disimpan sementara di `.render/cache` agar render berikutnya lebih cepat. Hapus folder `.render` untuk membuat ulang semuanya.

## Render di GitHub Actions

1. Dorong repository ini ke GitHub.
2. Buka tab **Actions → Render TikTok MP4** dan jalankan **Run workflow**; workflow juga berjalan otomatis setiap push ke `main`.
3. Setelah selesai (sekitar 4 menit), MP4 tersedia di dua tempat:
   - **[Releases](../../releases)** — unduh langsung, tanpa login.
   - Artifact **utang-nagih-tiktok-mp4** di halaman run — perlu masuk akun GitHub.

Workflow berjalan di `ubuntu-24.04` dan memasang Chromium, FFmpeg, serta mesin TTS, lalu merender setiap frame secara deterministik. Tidak ada API key yang perlu disimpan.

## Ubah cerita

Semua naskah dan durasi adegan berada di `src/story.js`. Gambar karakter, kamera, captions, dan transisi berada di `src/art.js`. Jika durasi diubah, audio dan jumlah frame akan menyesuaikan otomatis saat render.

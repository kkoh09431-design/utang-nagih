import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { FPS, SCENES, TOTAL_DURATION } from '../src/story.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const WORK = resolve(ROOT, '.render');
const AUDIO = resolve(WORK, 'audio');
const CACHE = resolve(WORK, 'cache');
const OUTPUT = resolve(ROOT, 'output');
const SAMPLE_RATE = 48000;
const SPEECH_DELAY = 0.55;

for (const folder of [WORK, AUDIO, CACHE, OUTPUT]) await mkdir(folder, { recursive: true });

function exec(command, args, options = {}) {
  return new Promise((resolvePromise, reject) => {
    const child = spawn(command, args, { cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'], ...options });
    let stdout = '';
    let stderr = '';
    child.stdout?.on('data', (chunk) => { stdout += chunk; });
    child.stderr?.on('data', (chunk) => { stderr += chunk; });
    child.on('error', reject);
    child.on('close', (code) => {
      if (code === 0) resolvePromise(stdout.trim());
      else reject(new Error(`${command} gagal (kode ${code}):\n${stderr || stdout}`));
    });
  });
}

async function probeDuration(file) {
  const output = await exec('ffprobe', [
    '-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', file,
  ]);
  const duration = Number(output);
  if (!Number.isFinite(duration) || duration <= 0) throw new Error(`Durasi audio tidak valid: ${file}`);
  return duration;
}

async function createNarration() {
  const measured = [];
  const sceneFiles = [];
  console.log('Membuat voice-over bahasa Indonesia…');
  for (let index = 0; index < SCENES.length; index += 1) {
    const scene = SCENES[index];
    const hash = createHash('sha256').update(`id-ardivoice-1|${scene.narration}`).digest('hex').slice(0, 20);
    const rawFile = resolve(CACHE, `${hash}.mp3`);
    if (!existsSync(rawFile)) {
      try {
        await exec('python3', ['scripts/tts.py', scene.narration, rawFile]);
      } catch (error) {
        throw new Error(`Voice-over gagal dibuat. Pasang edge-tts/gTTS dan periksa koneksi internet.\n${error.message}`);
      }
    }
    const rawDuration = await probeDuration(rawFile);
    const maxSpeech = scene.duration - SPEECH_DELAY - 0.5;
    const speed = Math.min(2, Math.max(1, rawDuration / maxSpeech));
    const speechDuration = Math.min(rawDuration / speed, maxSpeech);
    const outputFile = resolve(AUDIO, `scene-${String(index).padStart(2, '0')}.wav`);
    const delayMs = Math.round(SPEECH_DELAY * 1000);
    const filters = [
      `atempo=${speed.toFixed(6)}`,
      `adelay=${delayMs}|${delayMs}`,
      `apad=whole_dur=${scene.duration}`,
      `atrim=0:${scene.duration}`,
      'aresample=48000',
      'aformat=sample_fmts=s16:channel_layouts=stereo',
    ].join(',');
    await exec('ffmpeg', [
      '-y', '-loglevel', 'error', '-i', rawFile, '-af', filters,
      '-ar', String(SAMPLE_RATE), '-ac', '2', '-c:a', 'pcm_s16le', outputFile,
    ]);
    measured.push({ speechDuration });
    sceneFiles.push(outputFile);
    console.log(`  Adegan ${index + 1}: ${speechDuration.toFixed(2)} detik narasi`);
  }

  const concatFile = resolve(AUDIO, 'concat.txt');
  await writeFile(concatFile, sceneFiles.map((file) => `file '${file.replaceAll("'", "'\\''")}'`).join('\n'));
  const narrationFile = resolve(AUDIO, 'narration.wav');
  await exec('ffmpeg', [
    '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', concatFile,
    '-c:a', 'pcm_s16le', narrationFile,
  ]);
  return { measured, narrationFile };
}

function createSoundDesign() {
  const length = Math.ceil(TOTAL_DURATION * SAMPLE_RATE);
  const left = new Float32Array(length);
  const right = new Float32Array(length);

  function addTone(start, duration, frequency, amplitude, endFrequency = frequency, timbre = 'sine', pan = 0) {
    const first = Math.max(0, Math.floor(start * SAMPLE_RATE));
    const last = Math.min(length, Math.ceil((start + duration) * SAMPLE_RATE));
    for (let i = first; i < last; i += 1) {
      const t = (i - first) / SAMPLE_RATE;
      const phase = Math.PI * 2 * (frequency * t + ((endFrequency - frequency) * t * t) / (2 * duration));
      let wave = Math.sin(phase);
      if (timbre === 'marimba') wave = Math.sin(phase) * 0.82 + Math.sin(phase * 2.01) * 0.18;
      if (timbre === 'square') wave = Math.sign(Math.sin(phase)) * 0.65;
      const attack = Math.min(1, t / 0.008);
      const release = Math.pow(Math.max(0, 1 - t / duration), timbre === 'marimba' ? 2.4 : 1.2);
      const value = wave * amplitude * attack * release;
      left[i] += value * (1 - Math.max(0, pan)) * 0.72;
      right[i] += value * (1 + Math.min(0, pan)) * 0.72;
    }
  }

  function addNoise(start, duration, amplitude, seed = 1) {
    const first = Math.max(0, Math.floor(start * SAMPLE_RATE));
    const last = Math.min(length, Math.ceil((start + duration) * SAMPLE_RATE));
    for (let i = first; i < last; i += 1) {
      const t = (i - first) / SAMPLE_RATE;
      const noise = Math.sin((i + seed) * 12.9898) * Math.sin((i + seed) * 0.731);
      const value = noise * amplitude * Math.pow(Math.max(0, 1 - t / duration), 2);
      left[i] += value * 0.7;
      right[i] += value * 0.7;
    }
  }

  const melody = [220, 261.63, 311.13, 246.94, 196, 233.08, 293.66, 207.65];
  for (let step = 0; step < TOTAL_DURATION * 2; step += 1) {
    const start = step * 0.5;
    const note = melody[step % melody.length];
    addTone(start, 0.42, note, step % 4 === 0 ? 0.075 : 0.045, note * 0.985, 'marimba', step % 2 ? 0.2 : -0.2);
    if (step % 2 === 0) addTone(start, 0.48, note / 2, 0.065, note / 2, 'sine');
    if (step % 4 === 2) addNoise(start, 0.09, 0.018, step);
  }

  const starts = [];
  let cursor = 0;
  SCENES.forEach((scene, index) => {
    starts.push(cursor);
    addTone(cursor + 0.08, 0.24, 210, 0.15, index === 2 ? 300 : 420, 'sine', index % 2 ? 0.35 : -0.35);
    addTone(cursor + 0.22, 0.18, index > 3 ? 520 : 310, 0.075, index > 3 ? 760 : 270, 'marimba');
    cursor += scene.duration;
  });

  const tremble = starts[1];
  for (let i = 0; i < 3; i += 1) addTone(tremble + 1.2 + i * 0.18, 0.12, 130, 0.16, 95, 'square');
  addTone(starts[2] + 0.9, 0.5, 240, 0.16, 720, 'square');
  for (let i = 0; i < 4; i += 1) addTone(starts[3] + 0.6 + i * 0.2, 0.2, 640 + i * 90, 0.06, 880 + i * 70, 'marimba');
  addNoise(starts[5], 0.5, 0.2, 140);
  addTone(starts[5], 0.7, 110, 0.28, 50, 'square');
  for (let i = 0; i < 10; i += 1) addTone(starts[5] + 0.1 + i * 0.11, 0.16, 700 + i * 45, 0.055, 980 + i * 40);
  addTone(starts[6] + 0.4, 0.6, 300, 0.14, 90, 'saw');
  [261.63, 329.63, 392, 523.25].forEach((note, index) => {
    addTone(starts[7] + 0.5, 2.2, note, 0.1, note, 'marimba', index * 0.2 - 0.3);
  });

  const buffer = Buffer.alloc(44 + length * 4);
  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + length * 4, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(2, 22);
  buffer.writeUInt32LE(SAMPLE_RATE, 24);
  buffer.writeUInt32LE(SAMPLE_RATE * 4, 28);
  buffer.writeUInt16LE(4, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(length * 4, 40);
  for (let i = 0; i < length; i += 1) {
    buffer.writeInt16LE(Math.round(Math.max(-1, Math.min(1, left[i])) * 32767), 44 + i * 4);
    buffer.writeInt16LE(Math.round(Math.max(-1, Math.min(1, right[i])) * 32767), 46 + i * 4);
  }
  const file = resolve(AUDIO, 'sound-design.wav');
  return writeFile(file, buffer).then(() => file);
}

function startServer() {
  const mime = {
    '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8',
    '.png': 'image/png', '.svg': 'image/svg+xml',
  };
  const server = createServer(async (request, response) => {
    try {
      const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
      const file = resolve(ROOT, `.${pathname === '/' ? '/index.html' : pathname}`);
      if (!file.startsWith(`${ROOT}${sep}`)) throw new Error('Invalid path');
      const body = await readFile(file);
      response.writeHead(200, { 'Content-Type': mime[extname(file)] || 'application/octet-stream' });
      response.end(body);
    } catch {
      response.writeHead(404);
      response.end('Not found');
    }
  });
  return new Promise((resolvePromise) => {
    server.listen(0, '127.0.0.1', () => resolvePromise({ server, port: server.address().port }));
  });
}

async function mixAudio(narrationFile, soundFile) {
  const finalAudio = resolve(AUDIO, 'final-audio.wav');
  await exec('ffmpeg', [
    '-y', '-loglevel', 'error', '-i', narrationFile, '-i', soundFile,
    '-filter_complex',
    '[0:a]volume=1.05[n];[1:a]volume=0.72[s];[n][s]amix=inputs=2:duration=longest:normalize=0,alimiter=limit=0.94[a]',
    '-map', '[a]', '-t', String(TOTAL_DURATION), '-ar', String(SAMPLE_RATE), '-ac', '2', '-c:a', 'pcm_s16le', finalAudio,
  ]);
  return finalAudio;
}

async function renderVideo(measured) {
  const { server, port } = await startServer();
  let browser;
  try {
    browser = await chromium.launch({
      headless: true,
      args: ['--disable-dev-shm-usage', '--font-render-hinting=none', '--hide-scrollbars'],
    });
    const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
    await page.goto(`http://127.0.0.1:${port}/?render=1`, { waitUntil: 'networkidle' });
    await page.waitForFunction(() => window.__animationReady === true);
    await page.evaluate((timing) => window.setRenderTimeline(timing), measured);

    const silentVideo = resolve(WORK, 'picture.mp4');
    const encoder = spawn('ffmpeg', [
      '-y', '-loglevel', 'error', '-f', 'image2pipe', '-vcodec', 'png', '-framerate', String(FPS), '-i', 'pipe:0',
      '-an', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p',
      '-r', String(FPS), '-frames:v', String(Math.round(TOTAL_DURATION * FPS)), silentVideo,
    ], { cwd: ROOT, stdio: ['pipe', 'ignore', 'pipe'] });
    let encoderErrors = '';
    encoder.stderr.on('data', (chunk) => { encoderErrors += chunk; });
    const encoderDone = new Promise((resolvePromise, reject) => {
      encoder.on('error', reject);
      encoder.on('close', (code) => code === 0 ? resolvePromise() : reject(new Error(`Encoder gagal:\n${encoderErrors}`)));
    });
    encoder.stdin.on('error', (error) => {
      if (error.code !== 'EPIPE') throw error;
    });

    const frames = Math.round(TOTAL_DURATION * FPS);
    console.log(`Merender ${frames} frame pada 1080×1920 / ${FPS} fps…`);
    for (let frame = 0; frame < frames; frame += 1) {
      await page.evaluate((seconds) => window.renderAt(seconds), frame / FPS);
      const screenshot = await page.screenshot({ type: 'png', animations: 'disabled' });
      if (!encoder.stdin.write(screenshot)) await once(encoder.stdin, 'drain');
      if (frame % (FPS * 5) === 0 || frame === frames - 1) {
        console.log(`  ${Math.round(((frame + 1) / frames) * 100)}% — frame ${frame + 1}/${frames}`);
      }
    }
    encoder.stdin.end();
    await encoderDone;
    return silentVideo;
  } finally {
    if (browser) await browser.close();
    await new Promise((resolvePromise) => server.close(resolvePromise));
  }
}

try {
  const { measured, narrationFile } = await createNarration();
  const soundFile = await createSoundDesign();
  const finalAudio = await mixAudio(narrationFile, soundFile);
  const silentVideo = await renderVideo(measured);
  const finalFile = resolve(OUTPUT, 'utang-nagih-tiktok.mp4');
  console.log('Menggabungkan gambar dan audio…');
  await exec('ffmpeg', [
    '-y', '-loglevel', 'error', '-i', silentVideo, '-i', finalAudio,
    '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', String(SAMPLE_RATE),
    '-t', String(TOTAL_DURATION), '-movflags', '+faststart',
    '-metadata', 'title=Utang Nagih - Kampung Sukamaju', finalFile,
  ]);
  console.log(`\nSelesai: ${finalFile}`);
} catch (error) {
  console.error(`\n${error.stack || error.message}`);
  process.exitCode = 1;
}

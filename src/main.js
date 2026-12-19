import { createTimeline, sceneIndexAt } from './story.js';
import { drawFrame } from './art.js';

const canvas = document.querySelector('#stage');
const ctx = canvas.getContext('2d', { alpha: false });
const playButton = document.querySelector('#play');
const canvasPlay = document.querySelector('#canvas-play');
const restartButton = document.querySelector('#restart');
const muteButton = document.querySelector('#mute');
const seek = document.querySelector('#seek');
const timeLabel = document.querySelector('#time');
const sceneList = document.querySelector('#scene-list');
const renderMode = new URLSearchParams(window.location.search).has('render');

let timeline = createTimeline();
let currentTime = 0;
let playing = false;
let muted = false;
let lastFrame = performance.now();
let spokenScene = -1;
let indonesianVoice;

document.body.classList.toggle('render', renderMode);
seek.max = String(timeline.duration);

function selectVoice() {
  if (!('speechSynthesis' in window)) return;
  const voices = window.speechSynthesis.getVoices();
  indonesianVoice = voices.find((voice) => /^id([-_]|$)/i.test(voice.lang))
    || voices.find((voice) => /indonesia/i.test(voice.name));
}
if ('speechSynthesis' in window) {
  selectVoice();
  window.speechSynthesis.addEventListener('voiceschanged', selectVoice);
}

function speakScene(index) {
  if (renderMode || muted || !playing || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(timeline.scenes[index].narration);
  utterance.lang = 'id-ID';
  utterance.rate = 1.02;
  utterance.pitch = 1.02;
  if (indonesianVoice) utterance.voice = indonesianVoice;
  window.speechSynthesis.speak(utterance);
  spokenScene = index;
}

function stopSpeech() {
  spokenScene = -1;
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
}

function formatTime(seconds) {
  const safe = Math.max(0, Math.round(seconds));
  return `${String(Math.floor(safe / 60)).padStart(2, '0')}:${String(safe % 60).padStart(2, '0')}`;
}

function updateUI() {
  const index = sceneIndexAt(timeline, currentTime);
  playButton.classList.toggle('playing', playing);
  playButton.setAttribute('aria-label', playing ? 'Jeda' : 'Putar');
  canvasPlay.classList.toggle('hidden', playing || currentTime > 0.1);
  muteButton.classList.toggle('muted', muted);
  muteButton.setAttribute('aria-label', muted ? 'Nyalakan narasi' : 'Matikan narasi');
  seek.value = String(currentTime);
  seek.style.setProperty('--progress', `${(currentTime / timeline.duration) * 100}%`);
  timeLabel.textContent = `${formatTime(currentTime)} / ${formatTime(timeline.duration)}`;
  sceneList.querySelectorAll('.scene-button').forEach((button, buttonIndex) => {
    button.classList.toggle('active', buttonIndex === index);
    button.setAttribute('aria-current', buttonIndex === index ? 'true' : 'false');
  });
}

function draw() {
  drawFrame(ctx, timeline, currentTime);
  updateUI();
}

function setPlaying(value) {
  if (value && currentTime >= timeline.duration - 0.05) currentTime = 0;
  playing = value;
  lastFrame = performance.now();
  if (playing) {
    canvasPlay.classList.add('hidden');
    speakScene(sceneIndexAt(timeline, currentTime));
  } else {
    stopSpeech();
  }
  draw();
}

function seekTo(value) {
  currentTime = Math.max(0, Math.min(timeline.duration - 0.001, value));
  if (playing) speakScene(sceneIndexAt(timeline, currentTime));
  draw();
}

playButton.addEventListener('click', () => setPlaying(!playing));
canvasPlay.addEventListener('click', () => setPlaying(true));
canvas.addEventListener('click', () => { if (!renderMode) setPlaying(!playing); });
restartButton.addEventListener('click', () => {
  currentTime = 0;
  if (playing) speakScene(0);
  draw();
});
muteButton.addEventListener('click', () => {
  muted = !muted;
  if (muted) stopSpeech();
  else if (playing) speakScene(sceneIndexAt(timeline, currentTime));
  draw();
});
seek.addEventListener('input', (event) => seekTo(Number(event.target.value)));
document.addEventListener('keydown', (event) => {
  if (renderMode || event.target instanceof HTMLInputElement) return;
  if (event.code === 'Space') {
    event.preventDefault();
    setPlaying(!playing);
  } else if (event.code === 'ArrowLeft') {
    seekTo(currentTime - 1);
  } else if (event.code === 'ArrowRight') {
    seekTo(currentTime + 1);
  }
});

timeline.scenes.forEach((scene, index) => {
  const button = document.createElement('button');
  button.className = 'scene-button';
  button.innerHTML = `<span class="scene-number">${String(index + 1).padStart(2, '0')}</span><span>${scene.label}</span>`;
  button.setAttribute('aria-label', `Adegan ${index + 1}: ${scene.label}`);
  button.addEventListener('click', () => seekTo(scene.start));
  sceneList.appendChild(button);
});

function tick(now) {
  if (playing) {
    const delta = Math.min((now - lastFrame) / 1000, 0.1);
    lastFrame = now;
    currentTime += delta;
    if (currentTime >= timeline.duration) {
      currentTime = timeline.duration - 0.001;
      setPlaying(false);
    } else {
      const index = sceneIndexAt(timeline, currentTime);
      if (index !== spokenScene) speakScene(index);
      draw();
    }
  } else {
    lastFrame = now;
  }
  requestAnimationFrame(tick);
}

window.setRenderTimeline = (measured) => {
  timeline = createTimeline(measured);
  currentTime = 0;
  draw();
};
window.renderAt = (seconds) => {
  playing = false;
  currentTime = Math.max(0, Math.min(timeline.duration - 0.001, seconds));
  drawFrame(ctx, timeline, currentTime);
  return { duration: timeline.duration, frames: Math.round(timeline.duration * 24) };
};

draw();
window.__animationReady = true;
if (!renderMode) requestAnimationFrame(tick);

import { sceneIndexAt } from './story.js';

const W = 1080;
const H = 1920;
const INK = '#18162d';
const SKIN = '#c98151';

const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value));
const easeOut = (value) => 1 - Math.pow(1 - clamp(value), 3);
const easeBack = (value) => {
  const x = clamp(value);
  const c = 1.70158;
  return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2);
};
const random = (seed) => {
  const value = Math.sin(seed * 91.731 + 17.17) * 43758.5453;
  return value - Math.floor(value);
};

function roundedRect(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, Math.abs(width) / 2, Math.abs(height) / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry, fill, stroke = INK, lineWidth = 8) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke && lineWidth) { ctx.strokeStyle = stroke; ctx.lineWidth = lineWidth; ctx.stroke(); }
}

function line(ctx, points, color, width) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i][0], points[i][1]);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
}

function text(ctx, value, x, y, size, color = '#fff', align = 'center', stroke = 0, weight = 900) {
  ctx.font = `${weight} ${size}px Arial, Helvetica, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  if (stroke) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = stroke;
    ctx.lineJoin = 'round';
    ctx.strokeText(value, x, y);
  }
  ctx.fillStyle = color;
  ctx.fillText(value, x, y);
}

function drawStars(ctx, time, count = 46) {
  for (let i = 0; i < count; i += 1) {
    const x = random(i + 12) * W;
    const y = 80 + random(i + 70) * 760;
    const alpha = 0.35 + Math.sin(time * 2 + i) * 0.22;
    ellipse(ctx, x, y, 2 + random(i + 4) * 3, 2 + random(i + 4) * 3, `rgba(255,255,220,${alpha})`, null, 0);
  }
}

function drawMoon(ctx, x, y, radius = 88) {
  ctx.save();
  ctx.shadowColor = 'rgba(188,229,255,.55)';
  ctx.shadowBlur = 65;
  ellipse(ctx, x, y, radius, radius, '#e4f5e9', null, 0);
  ctx.shadowBlur = 0;
  ellipse(ctx, x - radius * 0.3, y - radius * 0.15, radius * 0.18, radius * 0.13, '#c5dfd8', null, 0);
  ellipse(ctx, x + radius * 0.25, y + radius * 0.28, radius * 0.12, radius * 0.16, '#c5dfd8', null, 0);
  ctx.restore();
}

function drawBoardingHouse(ctx, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, 1400);
  sky.addColorStop(0, '#10152f');
  sky.addColorStop(0.65, '#373258');
  sky.addColorStop(1, '#776078');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);
  drawStars(ctx, time);
  drawMoon(ctx, 870, 310, 96);

  ctx.fillStyle = '#202b43';
  ctx.beginPath();
  ctx.moveTo(0, 960);
  for (let x = 0; x <= W; x += 90) ctx.lineTo(x, 840 - random(x) * 150);
  ctx.lineTo(W, 1320); ctx.lineTo(0, 1320); ctx.fill();

  ctx.save();
  ctx.translate(540, 1260);
  ctx.fillStyle = '#77718c';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 12;
  ctx.fillRect(-390, -610, 780, 610);
  ctx.strokeRect(-390, -610, 780, 610);
  ctx.fillStyle = '#3c3653';
  ctx.beginPath();
  ctx.moveTo(-455, -600); ctx.lineTo(0, -790); ctx.lineTo(455, -600); ctx.closePath();
  ctx.fill(); ctx.stroke();

  for (let floor = 0; floor < 2; floor += 1) {
    for (let column = 0; column < 3; column += 1) {
      const x = -285 + column * 285;
      const y = -480 + floor * 270;
      const haunted = floor === 0 && column === 2;
      ctx.fillStyle = haunted ? '#c4f4e9' : '#f6ce73';
      ctx.fillRect(x - 75, y - 75, 150, 150);
      ctx.strokeRect(x - 75, y - 75, 150, 150);
      line(ctx, [[x, y - 75], [x, y + 75]], INK, 8);
      line(ctx, [[x - 75, y], [x + 75, y]], INK, 8);
      if (haunted) {
        ellipse(ctx, x, y + 5, 30, 42, '#455066', null, 0);
        ellipse(ctx, x - 10, y - 3, 4, 7, '#d9fff2', null, 0);
        ellipse(ctx, x + 10, y - 3, 4, 7, '#d9fff2', null, 0);
        text(ctx, '13', x, y + 112, 28, '#fff', 'center', 4);
      }
    }
  }
  roundedRect(ctx, -240, -715, 480, 90, 15);
  ctx.fillStyle = '#f0d58c'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.stroke();
  text(ctx, 'KOS MELATI', 0, -668, 47, INK, 'center', 0, 1000);
  ctx.fillStyle = '#393149'; ctx.fillRect(-65, -180, 130, 180); ctx.strokeRect(-65, -180, 130, 180);
  ctx.restore();

  ctx.fillStyle = '#263c3b'; ctx.fillRect(0, 1260, W, 660);
  ctx.fillStyle = '#6b6681';
  ctx.beginPath(); ctx.moveTo(390, 1260); ctx.lineTo(690, 1260); ctx.lineTo(920, 1920); ctx.lineTo(160, 1920); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 14; i += 1) {
    ellipse(ctx, random(i + 20) * W, 1250 + random(i + 50) * 170, 80, 65, i % 2 ? '#294845' : '#34524b', null, 0);
  }
}

function drawWindow(ctx, x, y, scale = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = '#14203d'; ctx.fillRect(-135, -180, 270, 360);
  ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.strokeRect(-135, -180, 270, 360);
  drawMoon(ctx, 55, -80, 46);
  for (let i = 0; i < 8; i += 1) ellipse(ctx, -105 + random(i) * 210, -155 + random(i + 3) * 200, 3, 3, '#fff6c9', null, 0);
  line(ctx, [[0, -180], [0, 180]], INK, 9);
  line(ctx, [[-135, 0], [135, 0]], INK, 9);
  ctx.fillStyle = '#735b91';
  ctx.beginPath(); ctx.moveTo(-180, -205); ctx.lineTo(-105, -180); ctx.lineTo(-110, 200); ctx.lineTo(-180, 230); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(180, -205); ctx.lineTo(105, -180); ctx.lineTo(110, 200); ctx.lineTo(180, 230); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
}

function drawWardrobe(ctx, x, y, scale = 1, open = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = '#191629'; ctx.fillRect(-165, -650, 330, 650);
  ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.strokeRect(-165, -650, 330, 650);
  if (open > 0.05) {
    ctx.fillStyle = '#090b18'; ctx.fillRect(-145, -625, 290, 600);
    for (let i = 0; i < 5; i += 1) line(ctx, [[-120, -530 + i * 85], [110, -545 + i * 85]], '#25243b', 8);
  }
  ctx.save(); ctx.translate(-open * 145, 0); ctx.rotate(-open * 0.09);
  ctx.fillStyle = '#66506b'; ctx.fillRect(-155, -640, 310, 640);
  ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.strokeRect(-155, -640, 310, 640);
  ctx.fillStyle = '#7e627e'; ctx.fillRect(-115, -585, 230, 520); ctx.strokeRect(-115, -585, 230, 520);
  ellipse(ctx, 85, -315, 12, 12, '#edcc74', INK, 5);
  ctx.restore();
  ctx.fillStyle = '#493a56'; ctx.fillRect(-190, -10, 380, 35); ctx.strokeRect(-190, -10, 380, 35);
  ctx.restore();
}

function drawBed(ctx, x, y, scale = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  roundedRect(ctx, -310, -180, 620, 250, 30);
  ctx.fillStyle = '#4c3d62'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.stroke();
  roundedRect(ctx, -290, -195, 580, 175, 28);
  ctx.fillStyle = '#e3d8d2'; ctx.fill(); ctx.stroke();
  roundedRect(ctx, -250, -175, 185, 82, 30);
  ctx.fillStyle = '#fff2d9'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.stroke();
  ctx.fillStyle = '#547ca0';
  ctx.beginPath(); ctx.moveTo(-35, -195); ctx.lineTo(290, -195); ctx.lineTo(290, -20); ctx.lineTo(-80, -20); ctx.closePath(); ctx.fill(); ctx.stroke();
  for (let i = 0; i < 5; i += 1) line(ctx, [[20 + i * 55, -170], [45 + i * 55, -55]], '#78a2be', 10);
  line(ctx, [[-260, 65], [-260, 140]], INK, 22);
  line(ctx, [[260, 65], [260, 140]], INK, 22);
  ctx.restore();
}

function drawRoom(ctx, time, sceneIndex) {
  const palettes = [
    ['#242441', '#55465f'], ['#1c203b', '#4a3e5a'], ['#141a34', '#3b3453'],
    ['#20203d', '#514059'], ['#19223e', '#3d4b64'], ['#202540', '#43566a'],
    ['#24213e', '#5a435d'], ['#14182e', '#39344d'],
  ];
  const palette = palettes[sceneIndex];
  const wall = ctx.createLinearGradient(0, 0, 0, 1280);
  wall.addColorStop(0, palette[0]); wall.addColorStop(1, palette[1]);
  ctx.fillStyle = wall; ctx.fillRect(0, 0, W, 1280);
  for (let x = 45; x < W; x += 130) line(ctx, [[x, 0], [x, 1170]], 'rgba(255,255,255,.025)', 6);
  drawWindow(ctx, 225, 560, 0.9);

  roundedRect(ctx, 425, 410, 210, 250, 8);
  ctx.fillStyle = '#ba9b72'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.stroke();
  ctx.fillStyle = '#8bc0b5'; ctx.fillRect(447, 432, 166, 206);
  text(ctx, 'TETAP', 530, 495, 30, '#23344a', 'center', 0, 1000);
  text(ctx, 'TIDUR', 530, 540, 34, '#23344a', 'center', 0, 1000);
  text(ctx, ':)', 530, 590, 32, '#23344a');

  ctx.fillStyle = '#302a3e'; ctx.fillRect(0, 1190, W, 730);
  for (let y = 1250; y < H; y += 105) line(ctx, [[0, y], [W, y]], '#44384b', 7);
  for (let i = 0; i < 12; i += 1) line(ctx, [[i * 100, 1190], [i * 100 - 90, H]], '#3b3245', 5);
  ctx.fillStyle = '#221d32'; ctx.fillRect(0, 1165, W, 40);

  ellipse(ctx, 520, 1530, 410, 160, '#574968', null, 0);
  drawBed(ctx, 300, 1360, 0.9);
  const open = sceneIndex === 1 ? 0 : sceneIndex === 2 ? 0.85 : 0.52;
  drawWardrobe(ctx, 870, 1250, 0.9, open);
}

function drawPerson(ctx, x, y, scale, options = {}) {
  const {
    shirt = '#edc84f', pants = '#344568', skin = SKIN, mood = 'neutral', pose = 'idle',
    flip = false, hair = '#242235', bounce = 0,
  } = options;
  ctx.save();
  ctx.translate(x, y + bounce);
  ctx.scale(flip ? -scale : scale, scale);

  line(ctx, [[-48, -145], [-55, -25]], INK, 46);
  line(ctx, [[48, -145], [60, -25]], INK, 46);
  line(ctx, [[-48, -145], [-55, -25]], pants, 28);
  line(ctx, [[48, -145], [60, -25]], pants, 28);
  ellipse(ctx, -70, -12, 58, 24, '#252839', INK, 7);
  ellipse(ctx, 75, -12, 58, 24, '#252839', INK, 7);

  const poses = {
    idle: [[-115, -175], [115, -175]],
    point: [[-115, -175], [205, -315]],
    laugh: [[-145, -245], [145, -245]],
    shock: [[-145, -385], [145, -385]],
    hold: [[-120, -205], [120, -205]],
    smug: [[-85, -190], [135, -245]],
  };
  const hands = poses[pose] || poses.idle;
  const shoulders = [[-70, -290], [70, -290]];
  for (let i = 0; i < 2; i += 1) {
    const elbow = [(shoulders[i][0] + hands[i][0]) / 2, (shoulders[i][1] + hands[i][1]) / 2 + 25];
    line(ctx, [shoulders[i], elbow, hands[i]], INK, 42);
    line(ctx, [shoulders[i], elbow, hands[i]], shirt, 25);
    ellipse(ctx, hands[i][0], hands[i][1], 25, 27, skin, INK, 7);
  }

  roundedRect(ctx, -90, -340, 180, 210, 48);
  ctx.fillStyle = shirt; ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.18)';
  ctx.beginPath(); ctx.moveTo(-45, -325); ctx.lineTo(0, -280); ctx.lineTo(45, -325); ctx.closePath(); ctx.fill();
  text(ctx, '13', 0, -205, 52, 'rgba(30,34,55,.65)', 'center', 0, 1000);

  ellipse(ctx, 0, -422, 94, 99, skin, INK, 9);
  ellipse(ctx, -92, -418, 20, 29, skin, INK, 7);
  ellipse(ctx, 92, -418, 20, 29, skin, INK, 7);
  ctx.fillStyle = hair;
  ctx.beginPath();
  ctx.arc(0, -443, 94, Math.PI, Math.PI * 2);
  ctx.lineTo(86, -467);
  ctx.quadraticCurveTo(42, -560, -34, -519);
  ctx.quadraticCurveTo(-100, -500, -91, -431);
  ctx.closePath(); ctx.fill();
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath(); ctx.moveTo(-52 + i * 37, -493); ctx.lineTo(-35 + i * 35, -532 - (i % 2) * 12); ctx.lineTo(-8 + i * 30, -495); ctx.fill();
  }

  const eyeY = -435;
  if (mood === 'laugh' || mood === 'smug') {
    line(ctx, [[-53, eyeY], [-30, eyeY - 8], [-12, eyeY]], INK, 9);
    line(ctx, [[12, eyeY], [30, eyeY - 8], [53, eyeY]], INK, 9);
  } else if (mood === 'shock') {
    ellipse(ctx, -34, eyeY, 20, 26, '#fff', INK, 6);
    ellipse(ctx, 34, eyeY, 20, 26, '#fff', INK, 6);
    ellipse(ctx, -34, eyeY + 3, 7, 10, INK, null, 0);
    ellipse(ctx, 34, eyeY + 3, 7, 10, INK, null, 0);
  } else {
    ellipse(ctx, -34, eyeY, 12, 17, INK, null, 0);
    ellipse(ctx, 34, eyeY, 12, 17, INK, null, 0);
    ellipse(ctx, -30, eyeY - 5, 3, 5, '#fff', null, 0);
    ellipse(ctx, 38, eyeY - 5, 3, 5, '#fff', null, 0);
  }
  if (mood === 'angry') {
    line(ctx, [[-58, -473], [-15, -458]], INK, 9);
    line(ctx, [[58, -473], [15, -458]], INK, 9);
  }
  if (mood === 'laugh') {
    roundedRect(ctx, -48, -397, 96, 60, 25); ctx.fillStyle = '#642f3b'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.fillRect(-37, -390, 74, 15);
  } else if (mood === 'shock') {
    ellipse(ctx, 0, -374, 24, 30, '#642f3b', INK, 5);
  } else if (mood === 'angry') {
    ctx.beginPath(); ctx.arc(0, -350, 38, Math.PI + 0.25, Math.PI * 2 - 0.25); ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.stroke();
  } else {
    ctx.beginPath(); ctx.arc(0, -390, 42, 0.25, Math.PI - 0.25); ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.stroke();
  }
  ctx.restore();
}

function drawGhost(ctx, x, y, scale = 1, options = {}) {
  const { mood = 'spooky', flip = false, bounce = 0, alpha = 1 } = options;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y + bounce);
  ctx.scale(flip ? -scale : scale, scale);
  ctx.shadowColor = 'rgba(113,238,232,.45)';
  ctx.shadowBlur = 45;

  ctx.fillStyle = '#c8f3e9';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(-75, -390);
  ctx.bezierCurveTo(-160, -340, -120, -190, -150, -30);
  ctx.lineTo(-95, -70); ctx.lineTo(-45, -15); ctx.lineTo(5, -75); ctx.lineTo(65, -15); ctx.lineTo(140, -65);
  ctx.bezierCurveTo(110, -210, 155, -340, 75, -390);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.shadowBlur = 0;

  const handY = mood === 'spooky' ? -280 : -180;
  line(ctx, [[-85, -300], [-185, handY]], INK, 46);
  line(ctx, [[-85, -300], [-185, handY]], '#c8f3e9', 30);
  line(ctx, [[85, -300], [185, handY - 30]], INK, 46);
  line(ctx, [[85, -300], [185, handY - 30]], '#c8f3e9', 30);
  ellipse(ctx, -185, handY, 25, 30, '#c8f3e9', INK, 7);
  ellipse(ctx, 185, handY - 30, 25, 30, '#c8f3e9', INK, 7);

  ellipse(ctx, 0, -425, 92, 100, '#d9fff1', INK, 9);
  ctx.fillStyle = '#24243d';
  ctx.beginPath();
  ctx.arc(0, -450, 96, Math.PI, Math.PI * 2);
  ctx.lineTo(96, -345); ctx.lineTo(58, -390); ctx.lineTo(35, -505); ctx.lineTo(-30, -515); ctx.lineTo(-70, -390); ctx.lineTo(-96, -340);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  const eyeY = -430;
  if (mood === 'friendly') {
    line(ctx, [[-55, eyeY], [-35, eyeY - 10], [-15, eyeY]], INK, 9);
    line(ctx, [[15, eyeY], [35, eyeY - 10], [55, eyeY]], INK, 9);
  } else {
    ellipse(ctx, -34, eyeY, mood === 'scared' ? 19 : 13, mood === 'scared' ? 25 : 23, INK, null, 0);
    ellipse(ctx, 34, eyeY, mood === 'scared' ? 19 : 13, mood === 'scared' ? 25 : 23, INK, null, 0);
    ellipse(ctx, -30, eyeY - 6, 4, 6, '#fff', null, 0);
    ellipse(ctx, 38, eyeY - 6, 4, 6, '#fff', null, 0);
  }
  if (mood === 'spooky') {
    ellipse(ctx, 0, -375, 23, 34, '#596577', INK, 6);
    line(ctx, [[-63, -470], [-18, -455]], INK, 7);
    line(ctx, [[63, -470], [18, -455]], INK, 7);
  } else if (mood === 'scared') {
    ellipse(ctx, 0, -372, 25, 31, '#596577', INK, 6);
  } else {
    roundedRect(ctx, -45, -400, 90, 55, 25); ctx.fillStyle = '#596577'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.fillRect(-34, -392, 68, 13);
  }
  ctx.restore();
}

function drawFlashlight(ctx, x, y, scale = 1, angle = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle); ctx.scale(scale, scale);
  const beam = ctx.createLinearGradient(0, 0, 420, 0);
  beam.addColorStop(0, 'rgba(255,244,174,.48)'); beam.addColorStop(1, 'rgba(255,244,174,0)');
  ctx.fillStyle = beam;
  ctx.beginPath(); ctx.moveTo(60, -28); ctx.lineTo(450, -180); ctx.lineTo(450, 180); ctx.lineTo(60, 28); ctx.closePath(); ctx.fill();
  roundedRect(ctx, -95, -32, 170, 64, 20); ctx.fillStyle = '#e7bd4f'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.stroke();
  ctx.fillStyle = '#d8f4e7'; ctx.fillRect(50, -45, 45, 90); ctx.strokeRect(50, -45, 45, 90);
  ctx.restore();
}

function drawPhone(ctx, x, y, scale = 1, angle = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle); ctx.scale(scale, scale);
  roundedRect(ctx, -65, -110, 130, 220, 22); ctx.fillStyle = '#25283e'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.stroke();
  roundedRect(ctx, -51, -86, 102, 155, 10); ctx.fillStyle = '#72d9d5'; ctx.fill();
  ellipse(ctx, 0, 88, 10, 10, '#a7b3c9', null, 0);
  text(ctx, 'Wi-Fi', 0, -35, 25, INK, 'center', 0, 1000);
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath(); ctx.arc(0, 28, 25 + i * 20, Math.PI * 1.2, Math.PI * 1.8); ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.stroke();
  }
  ellipse(ctx, 0, 35, 7, 7, INK, null, 0);
  ctx.restore();
}

function drawLaptop(ctx, x, y, scale = 1, label = 'LIVE') {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  roundedRect(ctx, -180, -190, 360, 220, 18); ctx.fillStyle = '#33364e'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.stroke();
  ctx.fillStyle = '#9bc6cd'; ctx.fillRect(-155, -165, 310, 165);
  ellipse(ctx, 0, -85, 42, 50, '#d9fff1', INK, 6);
  ellipse(ctx, -14, -90, 5, 8, INK, null, 0); ellipse(ctx, 14, -90, 5, 8, INK, null, 0);
  roundedRect(ctx, -220, 20, 440, 42, 15); ctx.fillStyle = '#73778d'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.stroke();
  roundedRect(ctx, -145, -150, 100, 42, 10); ctx.fillStyle = '#e95365'; ctx.fill();
  text(ctx, label, -95, -128, 24, '#fff', 'center', 0, 1000);
  ctx.restore();
}

function drawPasswordNote(ctx, x, y, scale = 1, angle = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle); ctx.scale(scale, scale);
  ctx.fillStyle = '#fff3c7'; ctx.strokeStyle = INK; ctx.lineWidth = 8;
  ctx.fillRect(-180, -100, 360, 200); ctx.strokeRect(-180, -100, 360, 200);
  text(ctx, 'PASSWORD WI-FI', 0, -55, 28, '#c55262', 'center', 0, 1000);
  text(ctx, 'MELATI13', 0, 5, 51, INK, 'center', 0, 1000);
  text(ctx, 'jangan disebar!', 0, 65, 22, '#61576a', 'center', 0, 700);
  ctx.restore();
}

function drawImpact(ctx, x, y, size, color, rotation = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rotation);
  ctx.beginPath();
  for (let i = 0; i < 24; i += 1) {
    const radius = i % 2 ? size * 0.55 : size;
    const angle = (i / 24) * Math.PI * 2;
    const px = Math.cos(angle) * radius;
    const py = Math.sin(angle) * radius;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath(); ctx.fillStyle = color; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.stroke();
  ctx.restore();
}

function sceneEnter(ctx, local, index) {
  const enter = easeBack(local / 0.65);
  const direction = index % 2 ? 1 : -1;
  ctx.translate((1 - enter) * 100 * direction, (1 - easeOut(local / 0.5)) * 45);
  const zoom = 1 + 0.018 * Math.sin(local * 0.7) + (index === 2 ? 0.035 * easeOut(local / 1.2) : 0);
  ctx.translate(W / 2, 960);
  ctx.scale(zoom, zoom);
  ctx.translate(-W / 2, -960);
}

function drawScene(ctx, scene, time) {
  const local = time - scene.start;
  const bob = Math.sin(time * 3.2) * 7;
  const float = Math.sin(time * 2.4) * 18;
  ctx.save();
  sceneEnter(ctx, local, scene.index);

  if (scene.index === 0) {
    drawPerson(ctx, 510, 1460, 1.15, { mood: 'smug', pose: 'point', bounce: bob });
    roundedRect(ctx, 690, 1170, 180, 230, 20); ctx.fillStyle = '#65547d'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.stroke();
    text(ctx, '13', 780, 1280, 100, '#fff', 'center', 0, 1000);
    const titleIn = easeBack(local / 0.8);
    ctx.save(); ctx.translate(540, 480); ctx.scale(titleIn, titleIn); ctx.rotate(-0.045);
    text(ctx, 'KAMAR', 0, -70, 130, '#fff', 'center', 22, 1000);
    text(ctx, '13!', 0, 70, 168, '#72e2df', 'center', 25, 1000);
    ctx.restore();
  } else if (scene.index === 1) {
    drawPerson(ctx, 315, 1370, 0.98, { mood: 'shock', pose: 'shock', bounce: bob });
    roundedRect(ctx, 75, 1250, 490, 185, 45); ctx.fillStyle = '#547ca0'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.stroke();
    text(ctx, '02.00', 265, 740, 90, '#ff879c', 'center', 16, 1000);
    const knock = easeBack(local / 0.45);
    ctx.save(); ctx.translate(780, 750); ctx.scale(knock, knock); ctx.rotate(0.06);
    text(ctx, 'TOK!', 0, -65, 88, '#fff', 'center', 16, 1000);
    text(ctx, 'TOK! TOK!', 0, 40, 75, '#b79aff', 'center', 14, 1000);
    ctx.restore();
    for (let i = 0; i < 3; i += 1) line(ctx, [[680 - i * 18, 900 + i * 55], [635 - i * 22, 885 + i * 55]], '#d6c3ff', 10);
  } else if (scene.index === 2) {
    const reveal = easeOut(local / 0.8);
    ctx.save(); ctx.globalAlpha = reveal;
    drawGhost(ctx, 745, 1230, 1.17, { mood: 'spooky', bounce: float });
    ctx.restore();
    drawPerson(ctx, 245, 1390, 0.92, { mood: 'shock', pose: 'shock', bounce: bob });
    drawFlashlight(ctx, 395, 1100, 0.8, -0.28);
    text(ctx, '“DODI…', 510, 575, 82, '#d9fff1', 'center', 15, 1000);
    text(ctx, 'KELUAR…”', 510, 675, 82, '#d9fff1', 'center', 15, 1000);
  } else if (scene.index === 3) {
    drawPerson(ctx, 335, 1360, 1.2, { mood: 'angry', pose: 'point', bounce: bob });
    drawGhost(ctx, 820, 1250, 0.9, { mood: 'scared', flip: true, bounce: float });
    drawImpact(ctx, 515, 650, 320, '#ffd65a', -0.06);
    text(ctx, 'BAYAR', 515, 570, 74, INK, 'center', 0, 1000);
    text(ctx, 'SETENGAH', 515, 655, 66, INK, 'center', 0, 1000);
    text(ctx, 'UANG KOS!', 515, 745, 62, '#c44d60', 'center', 0, 1000);
    text(ctx, '?!', 900, 720, 100, '#fff', 'center', 17, 1000);
  } else if (scene.index === 4) {
    drawPerson(ctx, 210, 1380, 0.86, { mood: 'shock', pose: 'idle', bounce: bob });
    drawGhost(ctx, 565, 1260, 1.18, { mood: 'friendly', bounce: float });
    drawPhone(ctx, 800, 1040, 0.95, 0.12);
    const pop = easeBack(local / 0.65);
    ctx.save(); ctx.translate(540, 610); ctx.scale(pop, pop); ctx.rotate(-0.035);
    text(ctx, 'PASSWORD', 0, -70, 92, '#fff', 'center', 17, 1000);
    text(ctx, 'WI-FI?!', 0, 45, 122, '#ff8ca0', 'center', 20, 1000);
    ctx.restore();
  } else if (scene.index === 5) {
    drawPerson(ctx, 260, 1370, 1.02, { mood: 'smug', pose: 'point', bounce: bob });
    drawGhost(ctx, 790, 1240, 0.92, { mood: 'friendly', flip: true, bounce: float });
    drawPasswordNote(ctx, 530, 1000, 0.9, -0.06 + Math.sin(time * 2) * 0.02);
    drawLaptop(ctx, 800, 1390, 0.72, 'LIVE');
    text(ctx, '“BUAT LIVE', 540, 555, 72, '#fff', 'center', 14, 1000);
    text(ctx, 'STREAMING.”', 540, 645, 78, '#72e2b0', 'center', 15, 1000);
  } else if (scene.index === 6) {
    drawPerson(ctx, 160, 1390, 0.72, { mood: 'laugh', pose: 'laugh', bounce: bob });
    drawGhost(ctx, 480, 1260, 1.04, { mood: 'friendly', bounce: float });
    drawLaptop(ctx, 525, 1390, 1.05, 'LIVE');
    line(ctx, [[845, 740], [845, 1240]], INK, 20);
    line(ctx, [[845, 1240], [730, 1360]], INK, 18);
    line(ctx, [[845, 1240], [960, 1360]], INK, 18);
    ellipse(ctx, 845, 720, 135, 175, '#f6f2ce', INK, 15);
    ellipse(ctx, 845, 720, 85, 115, '#b9e9df', INK, 8);
    drawPhone(ctx, 845, 720, 0.45, 0);
    roundedRect(ctx, 680, 420, 320, 100, 25); ctx.fillStyle = '#e95365'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.stroke();
    text(ctx, '● LIVE  10,2K', 840, 472, 37, '#fff', 'center', 0, 1000);
    text(ctx, 'HANTU PALING HITS!', 540, 600, 66, '#ffcf5c', 'center', 13, 1000);
    for (let i = 0; i < 5; i += 1) text(ctx, '♥', 130 + i * 205, 900 + (i % 2) * 75 + Math.sin(time * 3 + i) * 20, 50, '#ff839b', 'center', 5);
  } else {
    drawPerson(ctx, 285, 1370, 1.02, { mood: 'laugh', pose: 'laugh', bounce: bob });
    drawGhost(ctx, 855, 1210, 0.82, { mood: 'scared', flip: true, bounce: Math.sin(time * 9) * 10 });
    drawLaptop(ctx, 520, 1370, 0.9, 'HOROR');
    ellipse(ctx, 510, 1230, 95, 60, '#f0c451', INK, 9);
    for (let i = 0; i < 9; i += 1) ellipse(ctx, 455 + random(i) * 110, 1160 + random(i + 2) * 55, 17, 15, '#fff0b2', INK, 4);
    text(ctx, 'FILM HOROR', 525, 570, 72, '#fff', 'center', 14, 1000);
    const punch = easeBack((local - 1.9) / 0.5);
    if (punch > 0) {
      ctx.save(); ctx.translate(540, 760); ctx.scale(punch, punch); ctx.rotate(-0.045);
      text(ctx, 'HANTUNYA', 0, -65, 98, '#75d8ff', 'center', 19, 1000);
      text(ctx, 'YANG TAKUT!', 0, 55, 92, '#fff', 'center', 18, 1000);
      ctx.restore();
    }
    for (let i = 0; i < 3; i += 1) line(ctx, [[950 + i * 20, 790 + i * 60], [1000 + i * 18, 770 + i * 60]], '#75d8ff', 10);
  }
  ctx.restore();
}

function drawCaptions(ctx, scene, time) {
  const activeIndex = scene.captions.findIndex((word) => time >= word.start && time < word.end);
  const visibleThrough = time < scene.speechStart ? -1 : activeIndex >= 0 ? activeIndex : scene.captions.length - 1;
  const size = scene.captions.length > 19 ? 58 : 64;
  const maxWidth = 920;
  const lines = [];
  let currentLine = [];
  let currentWidth = 0;
  ctx.font = `1000 ${size}px Arial, Helvetica, sans-serif`;
  scene.captions.forEach((word, index) => {
    const wordText = word.text.toUpperCase();
    const width = ctx.measureText(wordText).width;
    if (currentLine.length && currentWidth + width + 24 > maxWidth) {
      lines.push(currentLine);
      currentLine = [];
      currentWidth = 0;
    }
    currentLine.push({ ...word, wordText, width, index });
    currentWidth += width + 24;
  });
  if (currentLine.length) lines.push(currentLine);

  const lineHeight = size * 1.42;
  const totalHeight = lines.length * lineHeight;
  const startY = 1435 - totalHeight / 2;
  lines.forEach((words, lineIndex) => {
    const lineWidth = words.reduce((sum, word) => sum + word.width, 0) + (words.length - 1) * 24;
    let x = (W - lineWidth) / 2;
    const y = startY + lineIndex * lineHeight;
    words.forEach((word) => {
      const active = word.index === activeIndex;
      const future = word.index > visibleThrough;
      const wordProgress = active ? clamp((time - word.start) / 0.18) : 1;
      const pop = active ? 1 + (1 - easeOut(wordProgress)) * 0.22 : 1;
      ctx.save();
      ctx.translate(x + word.width / 2, y);
      ctx.scale(pop, pop);
      if (active) {
        roundedRect(ctx, -word.width / 2 - 14, -size * 0.62, word.width + 28, size * 1.12, 15);
        ctx.fillStyle = scene.accent; ctx.fill();
        ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.stroke();
        text(ctx, word.wordText, 0, 0, size, INK, 'center', 0, 1000);
      } else {
        ctx.globalAlpha = future ? 0.48 : 1;
        text(ctx, word.wordText, 0, 0, size, '#fff', 'center', 12, 1000);
      }
      ctx.restore();
      x += word.width + 24;
    });
  });
}

function drawOverlay(ctx, timeline, scene, time) {
  const local = time - scene.start;
  const topGradient = ctx.createLinearGradient(0, 0, 0, 250);
  topGradient.addColorStop(0, 'rgba(12,15,37,.72)');
  topGradient.addColorStop(1, 'rgba(12,15,37,0)');
  ctx.fillStyle = topGradient; ctx.fillRect(0, 0, W, 270);

  roundedRect(ctx, 48, 64, 250, 68, 18);
  ctx.fillStyle = 'rgba(20,22,45,.88)'; ctx.fill();
  text(ctx, 'KAMAR 13', 173, 98, 29, '#fff', 'center', 0, 1000);
  text(ctx, `0${scene.index + 1} / 08`, 1005, 98, 27, '#fff', 'right', 5, 800);

  const gap = 12;
  const barWidth = (W - 96 - gap * 7) / 8;
  timeline.scenes.forEach((item, index) => {
    const progress = index < scene.index ? 1 : index > scene.index ? 0 : clamp(local / scene.duration);
    roundedRect(ctx, 48 + index * (barWidth + gap), 155, barWidth, 9, 5);
    ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.fill();
    if (progress > 0) {
      roundedRect(ctx, 48 + index * (barWidth + gap), 155, barWidth * progress, 9, 5);
      ctx.fillStyle = index === scene.index ? scene.accent : '#fff'; ctx.fill();
    }
  });

  ctx.save(); ctx.translate(540, 255); ctx.rotate(-0.025);
  roundedRect(ctx, -275, -35, 550, 70, 16);
  ctx.fillStyle = scene.accent; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.stroke();
  text(ctx, scene.kicker, 0, 1, 28, INK, 'center', 0, 1000);
  ctx.restore();

  drawCaptions(ctx, scene, time);
  text(ctx, 'KOS MELATI STUDIO', 540, 1770, 25, 'rgba(255,255,255,.85)', 'center', 5, 800);
  if (scene.index < 7) text(ctx, 'TONTON SAMPAI AKHIR', 540, 1820, 20, 'rgba(255,255,255,.65)', 'center', 4, 700);

  if (local < 0.28) {
    const alpha = 1 - local / 0.28;
    ctx.fillStyle = `rgba(12,13,31,${alpha * 0.7})`;
    ctx.fillRect(0, 0, W, H);
  }
}

export function drawFrame(ctx, timeline, time) {
  const safeTime = clamp(time, 0, timeline.duration - 0.0001);
  const scene = timeline.scenes[sceneIndexAt(timeline, safeTime)];
  ctx.clearRect(0, 0, W, H);
  ctx.save();
  if (scene.index === 0) drawBoardingHouse(ctx, safeTime);
  else drawRoom(ctx, safeTime, scene.index);
  drawScene(ctx, scene, safeTime);
  drawOverlay(ctx, timeline, scene, safeTime);
  ctx.restore();
}

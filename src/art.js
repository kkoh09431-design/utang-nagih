import { sceneIndexAt } from './story.js';

const W = 1080;
const H = 1920;
const INK = '#211b2f';
const SKIN = '#c98151';
const SKIN_LIGHT = '#e7ad79';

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

function drawCloud(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = 'rgba(255,255,255,.72)';
  ctx.beginPath();
  ctx.arc(-60, 5, 43, 0, Math.PI * 2);
  ctx.arc(-12, -22, 58, 0, Math.PI * 2);
  ctx.arc(48, 0, 45, 0, Math.PI * 2);
  ctx.rect(-62, 0, 114, 45);
  ctx.fill();
  ctx.restore();
}

function drawHouse(ctx, x, y, scale, wall, roof) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = wall;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 8;
  ctx.fillRect(-110, -170, 220, 170);
  ctx.strokeRect(-110, -170, 220, 170);
  ctx.beginPath();
  ctx.moveTo(-145, -160);
  ctx.lineTo(0, -275);
  ctx.lineTo(145, -160);
  ctx.closePath();
  ctx.fillStyle = roof;
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#5a3b35';
  ctx.fillRect(-35, -105, 70, 105);
  ctx.strokeRect(-35, -105, 70, 105);
  ctx.fillStyle = '#8ee4ef';
  ctx.fillRect(-90, -135, 38, 45);
  ctx.fillRect(52, -135, 38, 45);
  ctx.restore();
}

function drawTree(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  line(ctx, [[0, 0], [8, -170]], INK, 34);
  line(ctx, [[0, 0], [8, -170]], '#8b593d', 21);
  ellipse(ctx, -48, -175, 75, 85, '#52ad63', INK, 8);
  ellipse(ctx, 50, -190, 83, 92, '#60c774', INK, 8);
  ellipse(ctx, 5, -260, 90, 86, '#71d17c', INK, 8);
  ctx.restore();
}

function drawBackground(ctx, time, sceneIndex) {
  const palettes = [
    ['#74d9e8', '#d8f4df'], ['#82deec', '#fff0bf'], ['#ffb770', '#ffe4a6'],
    ['#b49ae8', '#ffd3ae'], ['#76d8d0', '#e3f5c8'], ['#ffb259', '#ffe68a'],
    ['#ef7e79', '#ffc78a'], ['#6ecbb8', '#f8e88e'],
  ];
  const palette = palettes[sceneIndex];
  const gradient = ctx.createLinearGradient(0, 0, 0, 1250);
  gradient.addColorStop(0, palette[0]);
  gradient.addColorStop(1, palette[1]);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, W, H);

  ellipse(ctx, 870, 280, 100, 100, '#ffe36b', null, 0);
  drawCloud(ctx, 150 + Math.sin(time * 0.16) * 35, 250, 1.1);
  drawCloud(ctx, 760 + Math.sin(time * 0.12 + 2) * 40, 420, 0.75);

  ctx.fillStyle = '#81b782';
  ctx.beginPath();
  ctx.moveTo(0, 680);
  ctx.quadraticCurveTo(190, 420, 420, 680);
  ctx.quadraticCurveTo(700, 390, 1080, 690);
  ctx.lineTo(1080, 1050);
  ctx.lineTo(0, 1050);
  ctx.fill();
  ctx.fillStyle = '#6da372';
  ctx.beginPath();
  ctx.moveTo(0, 790);
  ctx.quadraticCurveTo(300, 560, 610, 790);
  ctx.quadraticCurveTo(850, 600, 1080, 760);
  ctx.lineTo(1080, 1080);
  ctx.lineTo(0, 1080);
  ctx.fill();

  drawHouse(ctx, 170, 930, 0.8, '#f3c477', '#bc5b4f');
  drawHouse(ctx, 900, 940, 0.72, '#eaa3a1', '#6c567d');
  drawTree(ctx, 55, 1040, 0.72);
  drawTree(ctx, 1020, 1080, 0.68);

  ctx.fillStyle = '#acd681';
  ctx.fillRect(0, 920, W, 500);
  ctx.fillStyle = '#d9b77c';
  ctx.beginPath();
  ctx.moveTo(360, 920);
  ctx.lineTo(720, 920);
  ctx.lineTo(1020, 1640);
  ctx.lineTo(60, 1640);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7eba68';
  ctx.fillRect(0, 1390, W, H - 1390);
  for (let i = 0; i < 20; i += 1) {
    const x = random(i + 40) * W;
    const y = 1420 + random(i + 80) * 430;
    line(ctx, [[x, y], [x + 8, y - 18]], '#4b9959', 6);
  }
}

function drawLedger(ctx, x, y, scale = 1, angle = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  roundedRect(ctx, -70, -90, 140, 180, 12);
  ctx.fillStyle = '#6d4b9b';
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 9;
  ctx.stroke();
  ctx.fillStyle = '#fff0b8';
  ctx.fillRect(-48, -48, 96, 70);
  text(ctx, 'BON', 0, -14, 35, INK, 'center', 0, 1000);
  line(ctx, [[-42, 48], [38, 48]], '#d2b5ee', 7);
  ctx.restore();
}

function drawBox(ctx, x, y, scale = 1, open = false, angle = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  if (open) {
    ctx.fillStyle = '#d59a52';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(-140, -60); ctx.lineTo(-230, -140); ctx.lineTo(-120, -170); ctx.lineTo(-50, -75); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(140, -60); ctx.lineTo(230, -140); ctx.lineTo(120, -170); ctx.lineTo(50, -75); ctx.closePath();
    ctx.fill(); ctx.stroke();
  }
  ctx.fillStyle = '#dca45d';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.rect(-145, -70, 290, 180);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#efc87f';
  ctx.fillRect(-20, -70, 40, 180);
  ctx.strokeRect(-20, -70, 40, 180);
  roundedRect(ctx, -90, -15, 180, 62, 7);
  ctx.fillStyle = '#f8e8c8'; ctx.fill();
  text(ctx, 'MI INSTAN', 0, 16, 28, '#b5493f', 'center', 0, 1000);
  if (!open) {
    ctx.fillStyle = '#edc27c';
    ctx.beginPath();
    ctx.moveTo(-145, -70); ctx.lineTo(-90, -130); ctx.lineTo(145, -130); ctx.lineTo(145, -70); ctx.closePath();
    ctx.fill(); ctx.stroke();
    line(ctx, [[-20, -70], [-20, -130], [20, -130], [20, -70]], INK, 7);
  }
  ctx.restore();
}

function drawReceipt(ctx, x, y, scale, angle, label = 'BON') {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#fff9df';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-55, -75); ctx.lineTo(55, -75); ctx.lineTo(55, 75);
  ctx.lineTo(40, 64); ctx.lineTo(25, 75); ctx.lineTo(10, 64); ctx.lineTo(-5, 75);
  ctx.lineTo(-20, 64); ctx.lineTo(-35, 75); ctx.lineTo(-55, 62); ctx.closePath();
  ctx.fill(); ctx.stroke();
  text(ctx, label, 0, -38, 24, '#c24c49', 'center', 0, 1000);
  line(ctx, [[-35, -5], [35, -5]], '#8f8275', 5);
  line(ctx, [[-35, 17], [24, 17]], '#8f8275', 5);
  line(ctx, [[-35, 39], [30, 39]], '#8f8275', 5);
  ctx.restore();
}

function drawPerson(ctx, x, y, scale, options = {}) {
  const {
    shirt = '#e45858', pants = '#35324b', skin = SKIN, mood = 'neutral', pose = 'idle',
    flip = false, moustache = false, chain = false, hair = '#292332', bounce = 0,
  } = options;
  ctx.save();
  ctx.translate(x, y + bounce);
  ctx.scale(flip ? -scale : scale, scale);

  line(ctx, [[-48, -145], [-55, -25]], INK, 46);
  line(ctx, [[48, -145], [60, -25]], INK, 46);
  line(ctx, [[-48, -145], [-55, -25]], pants, 28);
  line(ctx, [[48, -145], [60, -25]], pants, 28);
  ellipse(ctx, -70, -12, 58, 24, '#302b39', INK, 7);
  ellipse(ctx, 75, -12, 58, 24, '#302b39', INK, 7);

  const poses = {
    idle: [[-115, -175], [115, -175]],
    point: [[-115, -175], [205, -315]],
    laugh: [[-145, -245], [145, -245]],
    shock: [[-145, -385], [145, -385]],
    hold: [[-120, -205], [120, -205]],
    nagih: [[-190, -285], [190, -285]],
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
  ctx.fillStyle = 'rgba(255,255,255,.16)';
  ctx.beginPath(); ctx.moveTo(-45, -325); ctx.lineTo(0, -280); ctx.lineTo(45, -325); ctx.closePath(); ctx.fill();
  if (chain) {
    ctx.beginPath(); ctx.arc(0, -307, 54, 0.2, Math.PI - 0.2);
    ctx.strokeStyle = '#ffd84d'; ctx.lineWidth = 12; ctx.stroke();
    ellipse(ctx, 0, -251, 18, 22, '#ffd84d', INK, 5);
  }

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
  if (!moustache) {
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath(); ctx.moveTo(-52 + i * 37, -493); ctx.lineTo(-35 + i * 35, -532 - (i % 2) * 12); ctx.lineTo(-8 + i * 30, -495); ctx.fill();
    }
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
  if (moustache) {
    ctx.fillStyle = '#41302e';
    ctx.beginPath(); ctx.moveTo(0, -397); ctx.quadraticCurveTo(-45, -423, -65, -388); ctx.quadraticCurveTo(-25, -375, 0, -390); ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, -397); ctx.quadraticCurveTo(45, -423, 65, -388); ctx.quadraticCurveTo(25, -375, 0, -390); ctx.fill();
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

function drawCrowd(ctx, time, excited = false, foreground = false) {
  const people = [
    [115, 1180, 0.74, '#7259ad'], [290, 1140, 0.69, '#e38a48'],
    [790, 1150, 0.72, '#4b9c91'], [970, 1190, 0.78, '#c95768'],
  ];
  people.forEach(([x, y, scale, shirt], index) => {
    const bounce = Math.sin(time * 4 + index * 1.7) * (excited ? 15 : 4);
    drawPerson(ctx, x, y + (foreground ? 150 : 0), scale * (foreground ? 1.15 : 1), {
      shirt, skin: index % 2 ? SKIN_LIGHT : SKIN, pose: excited ? 'nagih' : 'idle',
      mood: excited ? 'laugh' : 'neutral', moustache: index === 1, bounce,
    });
  });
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
  const zoom = 1 + 0.018 * Math.sin(local * 0.7) + (index === 5 ? 0.035 * easeOut(local / 1.2) : 0);
  ctx.translate(W / 2, 960);
  ctx.scale(zoom, zoom);
  ctx.translate(-W / 2, -960);
}

function drawScene(ctx, scene, time) {
  const local = time - scene.start;
  const bob = Math.sin(time * 3.2) * 7;
  ctx.save();
  sceneEnter(ctx, local, scene.index);

  if (scene.index === 0) {
    drawPerson(ctx, 590, 1260, 1.38, { shirt: '#d94e51', chain: true, mood: 'smug', pose: 'point', bounce: bob });
    drawLedger(ctx, 280, 1020, 1.05, -0.15 + Math.sin(time * 2) * 0.03);
    drawPerson(ctx, 140, 1260, 0.72, { shirt: '#539c8c', mood: 'shock', pose: 'idle', moustache: true });
    const titleIn = easeBack(local / 0.8);
    ctx.save(); ctx.translate(540, 540); ctx.scale(titleIn, titleIn); ctx.rotate(-0.055);
    text(ctx, 'UTANG', 0, -65, 132, '#fff', 'center', 22, 1000);
    text(ctx, 'NAGIH!', 0, 70, 150, '#ffd447', 'center', 24, 1000);
    ctx.restore();
  } else if (scene.index === 1) {
    drawPerson(ctx, 300, 1280, 1.18, { shirt: '#4a9b89', mood: 'neutral', pose: 'hold', moustache: true, bounce: bob });
    drawBox(ctx, 310, 1060, 0.9, false, Math.sin(time * 2) * 0.025);
    drawPerson(ctx, 810, 1270, 1.22, { shirt: '#d94e51', chain: true, mood: 'smug', pose: 'smug', flip: true });
    for (let i = 0; i < 4; i += 1) {
      const y = 1250 + i * 42;
      line(ctx, [[90, y], [45, y + 8]], '#fff3ce', 10);
    }
    text(ctx, 'KREK… KREK…', 270, 600, 55, '#fff', 'center', 12);
  } else if (scene.index === 2) {
    drawImpact(ctx, 790, 720, 285, '#ffdf59', 0.12);
    roundedRect(ctx, 625, 550, 340, 340, 25);
    ctx.fillStyle = '#fff8dd'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.stroke();
    text(ctx, 'BUNGA', 795, 635, 52, '#c54848', 'center', 0, 1000);
    text(ctx, '1 MOTOR', 795, 735, 67, INK, 'center', 0, 1000);
    text(ctx, '?!', 795, 825, 70, '#c54848', 'center', 0, 1000);
    drawPerson(ctx, 335, 1300, 1.43, { shirt: '#4a9b89', mood: 'shock', pose: 'shock', moustache: true, bounce: bob });
    drawPerson(ctx, 880, 1320, 0.9, { shirt: '#d94e51', chain: true, mood: 'smug', pose: 'smug', flip: true });
  } else if (scene.index === 3) {
    drawPerson(ctx, 550, 1280, 1.48, { shirt: '#d94e51', chain: true, mood: 'laugh', pose: 'laugh', bounce: Math.sin(time * 8) * 12 });
    text(ctx, 'HA HA HA!', 550, 510, 100, '#fff', 'center', 20, 1000);
    ctx.save(); ctx.translate(820, 800); ctx.rotate(0.12);
    ctx.fillStyle = '#ef5b72';
    ctx.beginPath(); ctx.moveTo(0, 70); ctx.bezierCurveTo(-160, -30, -75, -135, 0, -60); ctx.bezierCurveTo(75, -135, 160, -30, 0, 70); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.stroke();
    text(ctx, 'PARKIR', 0, -30, 32, '#fff', 'center', 0, 1000);
    ctx.restore();
    for (let i = 0; i < 5; i += 1) text(ctx, 'HA', 100 + i * 210, 990 + (i % 2) * 80, 36, '#ffd447', 'center', 7);
  } else if (scene.index === 4) {
    drawCrowd(ctx, time, false);
    drawPerson(ctx, 350, 1370, 1.18, { shirt: '#4a9b89', mood: 'smug', pose: 'hold', moustache: true, bounce: bob });
    drawBox(ctx, 540, 1250, 1.03, false, -0.04);
    drawPerson(ctx, 810, 1330, 1.04, { shirt: '#d94e51', chain: true, mood: 'neutral', pose: 'idle', flip: true });
    text(ctx, '“BAYAR TUNAI.”', 540, 580, 70, '#fff', 'center', 15, 1000);
  } else if (scene.index === 5) {
    const burst = easeOut(local / 0.55);
    drawImpact(ctx, 540, 750, 320 * burst, '#ffd447', local * 0.08);
    text(ctx, 'BRUK!', 540, 720, 115 * burst, '#e35150', 'center', 20, 1000);
    drawBox(ctx, 540, 1290, 1.3, true);
    for (let i = 0; i < 14; i += 1) {
      const angle = -Math.PI + (i / 13) * Math.PI;
      const distance = easeOut(local / (0.65 + random(i) * 0.4)) * (240 + random(i + 3) * 300);
      const x = 540 + Math.cos(angle) * distance;
      const y = 1110 + Math.sin(angle) * distance - random(i + 9) * 140;
      drawReceipt(ctx, x, y, 0.65 + random(i + 5) * 0.45, angle + local * (i % 2 ? 0.4 : -0.35), i % 3 ? 'BON' : 'JUKI');
    }
    drawPerson(ctx, 170, 1410, 0.9, { shirt: '#4a9b89', mood: 'laugh', pose: 'smug', moustache: true });
    drawPerson(ctx, 910, 1410, 0.9, { shirt: '#d94e51', chain: true, mood: 'shock', pose: 'shock', flip: true });
  } else if (scene.index === 6) {
    drawCrowd(ctx, time, true);
    drawPerson(ctx, 540, 1290, 1.32, { shirt: '#d94e51', chain: true, mood: 'shock', pose: 'shock', bounce: bob });
    drawReceipt(ctx, 210, 690, 1.15, -0.18, 'KOPI');
    drawReceipt(ctx, 540, 590, 1.2, 0.08, 'GULA');
    drawReceipt(ctx, 860, 710, 1.15, 0.19, 'SANDAL');
    roundedRect(ctx, 250, 980, 580, 105, 25);
    ctx.fillStyle = '#e74f55'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.stroke();
    text(ctx, 'RAJA BON SUKAMAJU', 540, 1034, 48, '#fff', 'center', 0, 1000);
  } else {
    drawPerson(ctx, 540, 1170, 1.06, { shirt: '#4a9b89', mood: 'laugh', pose: 'point', moustache: true, bounce: bob });
    drawCrowd(ctx, time, true, true);
    drawPerson(ctx, 880, 1160, 0.72, { shirt: '#d94e51', chain: true, mood: 'shock', pose: 'idle', flip: true });
    const punch = easeBack((local - 2.8) / 0.5);
    if (punch > 0) {
      ctx.save(); ctx.translate(540, 590); ctx.scale(punch, punch); ctx.rotate(-0.045);
      text(ctx, 'KAMIII!', 0, 0, 148, '#ffd447', 'center', 26, 1000);
      ctx.restore();
    }
    for (let i = 0; i < 28; i += 1) {
      const x = random(i + 300) * W;
      const y = 280 + ((random(i + 500) * 700 + local * (45 + random(i) * 70)) % 850);
      ctx.save(); ctx.translate(x, y); ctx.rotate(local + i); ctx.fillStyle = ['#ffd447', '#ef5c68', '#fff', '#5de0bd'][i % 4]; ctx.fillRect(-8, -15, 16, 30); ctx.restore();
    }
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
  topGradient.addColorStop(0, 'rgba(25,18,42,.5)');
  topGradient.addColorStop(1, 'rgba(25,18,42,0)');
  ctx.fillStyle = topGradient; ctx.fillRect(0, 0, W, 270);

  roundedRect(ctx, 48, 64, 250, 68, 18);
  ctx.fillStyle = 'rgba(30,24,43,.82)'; ctx.fill();
  text(ctx, 'UTANG NAGIH', 173, 98, 27, '#fff', 'center', 0, 1000);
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
  roundedRect(ctx, -225, -35, 450, 70, 16);
  ctx.fillStyle = scene.accent; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.stroke();
  text(ctx, scene.kicker, 0, 1, 30, INK, 'center', 0, 1000);
  ctx.restore();

  drawCaptions(ctx, scene, time);
  text(ctx, 'SUKAMAJU STUDIO', 540, 1770, 25, 'rgba(255,255,255,.85)', 'center', 5, 800);
  if (scene.index < 7) text(ctx, 'TONTON SAMPAI AKHIR', 540, 1820, 20, 'rgba(255,255,255,.65)', 'center', 4, 700);

  if (local < 0.28) {
    const alpha = 1 - local / 0.28;
    ctx.fillStyle = `rgba(27,20,40,${alpha * 0.7})`;
    ctx.fillRect(0, 0, W, H);
  }
}

export function drawFrame(ctx, timeline, time) {
  const safeTime = clamp(time, 0, timeline.duration - 0.0001);
  const scene = timeline.scenes[sceneIndexAt(timeline, safeTime)];
  ctx.clearRect(0, 0, W, H);
  ctx.save();
  drawBackground(ctx, safeTime, scene.index);
  drawScene(ctx, scene, safeTime);
  drawOverlay(ctx, timeline, scene, safeTime);
  ctx.restore();
}

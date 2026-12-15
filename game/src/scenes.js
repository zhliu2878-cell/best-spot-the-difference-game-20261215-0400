'use strict';
/* Twin Pictures scene painter.
   Every picture is drawn twice from the same code: variant 0 is the
   original, variant 1 quietly changes exactly the listed spots.
   Panel space is 560 x 460. Difference hit-areas use the same space. */

const PW = 560;
const PH = 460;

function skyWash(c, top, mid, low) {
  const g = c.createLinearGradient(0, 0, 0, PH);
  g.addColorStop(0, top);
  g.addColorStop(0.55, mid);
  g.addColorStop(1, low);
  c.fillStyle = g;
  c.fillRect(0, 0, PW, PH);
}
function disc(c, x, y, r, color) {
  c.fillStyle = color;
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
}
function ring(c, x, y, r, color, width) {
  c.strokeStyle = color; c.lineWidth = width || 3;
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.stroke();
}
function box(c, x, y, w, h, color) { c.fillStyle = color; c.fillRect(x, y, w, h); }
function tri(c, x1, y1, x2, y2, x3, y3, color) {
  c.fillStyle = color;
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineTo(x3, y3);
  c.closePath(); c.fill();
}
function puff(c, x, y, s, color) {
  c.fillStyle = color;
  for (const [dx, dy, r] of [[0, 0, 26], [-30, 6, 19], [30, 7, 20], [-8, -12, 20], [16, -9, 16]]) {
    c.beginPath(); c.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2); c.fill();
  }
  c.fillRect(x - 46 * s, y, 92 * s, 13 * s);
}
function bird(c, x, y, s, color) {
  c.strokeStyle = color; c.lineWidth = 2.4 * s; c.lineCap = 'round';
  c.beginPath();
  c.moveTo(x - 13 * s, y); c.quadraticCurveTo(x - 5 * s, y - 8 * s, x, y);
  c.quadraticCurveTo(x + 5 * s, y - 8 * s, x + 13 * s, y);
  c.stroke();
}
function pine(c, x, y, s, dark, light) {
  box(c, x - 4 * s, y - 26 * s, 8 * s, 28 * s, '#5b3a24');
  tri(c, x - 30 * s, y - 18 * s, x + 30 * s, y - 18 * s, x, y - 78 * s, dark);
  tri(c, x - 24 * s, y - 52 * s, x + 24 * s, y - 52 * s, x, y - 104 * s, light);
  tri(c, x - 16 * s, y - 84 * s, x + 16 * s, y - 84 * s, x, y - 126 * s, dark);
}
function roundTree(c, x, y, s, leaf, fruit) {
  box(c, x - 5 * s, y - 44 * s, 10 * s, 46 * s, '#6b4429');
  disc(c, x, y - 78 * s, 38 * s, leaf);
  disc(c, x - 30 * s, y - 58 * s, 26 * s, leaf);
  disc(c, x + 30 * s, y - 58 * s, 26 * s, leaf);
  if (fruit) {
    for (const [dx, dy] of [[-22, -84], [4, -102], [24, -70], [-6, -62], [16, -92]]) {
      disc(c, x + dx * s, y + dy * s, 5 * s, fruit);
    }
  }
}
function cottage(c, x, y, w, h, wall, roof, doorColor, litWindows) {
  box(c, x, y - h, w, h, wall);
  tri(c, x - 10, y - h, x + w + 10, y - h, x + w / 2, y - h - w * 0.42, roof);
  box(c, x + w / 2 - 11, y - 44, 22, 44, doorColor);
  disc(c, x + w / 2 + 6, y - 22, 2.6, '#f4d35e');
  const win = litWindows ? '#ffd97a' : '#9fd4e8';
  box(c, x + 12, y - h + 18, 20, 20, win);
  box(c, x + w - 32, y - h + 18, 20, 20, win);
  c.strokeStyle = 'rgba(60,40,20,.55)'; c.lineWidth = 2;
  c.strokeRect(x + 12, y - h + 18, 20, 20);
  c.strokeRect(x + w - 32, y - h + 18, 20, 20);
}
function lampPost(c, x, y, s, glowColor) {
  box(c, x - 2.5 * s, y - 92 * s, 5 * s, 92 * s, '#2e3440');
  box(c, x - 13 * s, y - 4 * s, 26 * s, 5 * s, '#2e3440');
  disc(c, x, y - 104 * s, 13 * s, glowColor);
  ring(c, x, y - 104 * s, 13 * s, '#2e3440', 3 * s);
  tri(c, x - 17 * s, y - 114 * s, x + 17 * s, y - 114 * s, x, y - 130 * s, '#2e3440');
}
function cat(c, x, y, s, fur) {
  c.fillStyle = fur;
  c.beginPath(); c.ellipse(x, y - 12 * s, 22 * s, 13 * s, 0, 0, Math.PI * 2); c.fill();
  disc(c, x + 20 * s, y - 26 * s, 12 * s, fur);
  tri(c, x + 11 * s, y - 34 * s, x + 16 * s, y - 48 * s, x + 20 * s, y - 35 * s, fur);
  tri(c, x + 22 * s, y - 35 * s, x + 28 * s, y - 48 * s, x + 31 * s, y - 33 * s, fur);
  c.strokeStyle = fur; c.lineWidth = 6 * s; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x - 20 * s, y - 16 * s);
  c.quadraticCurveTo(x - 38 * s, y - 30 * s, x - 34 * s, y - 48 * s); c.stroke();
  disc(c, x + 24 * s, y - 28 * s, 2 * s, '#20242e');
}
function boat(c, x, y, s, hull, sail) {
  tri(c, x, y - 118 * s, x, y - 22 * s, x + 52 * s, y - 22 * s, sail);
  tri(c, x - 4 * s, y - 104 * s, x - 4 * s, y - 22 * s, x - 40 * s, y - 22 * s, '#fff6e5');
  box(c, x - 2.5 * s, y - 124 * s, 5 * s, 106 * s, '#5b3a24');
  c.fillStyle = hull;
  c.beginPath();
  c.moveTo(x - 58 * s, y - 18 * s); c.lineTo(x + 62 * s, y - 18 * s);
  c.lineTo(x + 42 * s, y + 12 * s); c.lineTo(x - 38 * s, y + 12 * s);
  c.closePath(); c.fill();
  box(c, x - 58 * s, y - 24 * s, 120 * s, 7 * s, '#8a5a33');
}
function flag(c, x, y, s, color) {
  box(c, x, y, 3 * s, 44 * s, '#4a3626');
  tri(c, x + 3 * s, y + 2 * s, x + 34 * s, y + 10 * s, x + 3 * s, y + 19 * s, color);
}
function star(c, x, y, r, color) {
  c.fillStyle = color;
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5;
    const rr = i % 2 ? r * 0.45 : r;
    const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr;
    if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
  }
  c.closePath(); c.fill();
}

/* ---------------- Level 1: Harbor Dawn ---------------- */
function drawHarbor(c, v) {
  skyWash(c, '#7ec8e3', '#cdeef5', '#ffe8c9');
  disc(c, 468, 78, 40, '#ffd93d');
  disc(c, 468, 78, 52, 'rgba(255,217,61,.28)');
  puff(c, 105, 66, 1, '#ffffff');
  puff(c, 300, 44, 0.75, '#ffffff');
  if (v === 0) puff(c, 205, 112, 0.6, '#fdfdfd'); // diff: small cloud
  bird(c, 150, 140, 1, '#33566b');
  bird(c, 196, 122, 0.8, '#33566b');
  if (v === 1) bird(c, 372, 128, 0.9, '#33566b'); // diff: extra bird
  // distant headland + lighthouse
  tri(c, -20, 300, 210, 300, 60, 205, '#5e8c7b');
  tri(c, 60, 300, 300, 300, 175, 228, '#4c7a68');
  box(c, 78, 150, 26, 78, '#f7f3ea');
  box(c, 78, 168, 26, 14, v === 1 ? '#2a9d8f' : '#e4572e'); // diff: stripe color
  box(c, 78, 196, 26, 14, '#e4572e');
  box(c, 72, 132, 38, 18, '#33415c');
  disc(c, 91, 141, 6, '#ffe66d');
  tri(c, 68, 132, 114, 132, 91, 112, '#33415c');
  // sea
  box(c, 0, 300, PW, 160, '#2a9d8f');
  box(c, 0, 300, PW, 10, '#57c4ad');
  c.strokeStyle = 'rgba(255,255,255,.65)'; c.lineWidth = 3; c.lineCap = 'round';
  for (const [x, y, w] of [[40, 340, 52], [150, 372, 64], [330, 344, 58], [452, 386, 66], [90, 416, 70], [268, 424, 54], [420, 330, 44]]) {
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + w / 2, y - 7, x + w, y); c.stroke();
  }
  boat(c, 215, 356, 0.92, '#b23a48', v === 1 ? '#f4d35e' : '#f28482'); // diff: sail color
  boat(c, 428, 392, 0.66, '#38618c', '#ffffff');
  // quay
  box(c, 0, 428, PW, 32, '#8d6e63');
  box(c, 0, 428, PW, 7, '#a1887f');
  for (let x = 18; x < PW; x += 62) box(c, x, 442, 34, 4, 'rgba(0,0,0,.18)');
  // crates, barrel, cat, lamp
  box(c, 36, 388, 42, 42, '#c98f4e'); box(c, 44, 354, 34, 34, '#dda15e');
  c.strokeStyle = '#8a5a33'; c.lineWidth = 3;
  c.strokeRect(36, 388, 42, 42); c.strokeRect(44, 354, 34, 34);
  if (v === 0) { // diff: barrel missing on the right
    box(c, 500, 392, 34, 38, '#7f5539');
    box(c, 500, 400, 34, 5, '#5b3a24'); box(c, 500, 416, 34, 5, '#5b3a24');
  }
  cat(c, 128, 430, 0.9, v === 1 ? '#f2f2f2' : '#3b3b4f'); // diff: cat color
  lampPost(c, 330, 430, 0.82, '#fff3b0');
  flag(c, 215, 232, 0.8, v === 1 ? '#4361ee' : '#e4572e'); // diff: pennant color
}

/* ---------------- Level 2: Pine Camp ---------------- */
function drawCamp(c, v) {
  skyWash(c, '#a8dadc', '#eaf6f0', '#fef3d8');
  disc(c, 84, 72, 34, '#ffd93d');
  puff(c, 250, 58, 0.9, '#ffffff');
  puff(c, 452, 88, 0.7, '#ffffff');
  tri(c, -30, 290, 190, 290, 80, 150, '#7fb069');
  tri(c, 300, 290, 590, 290, 460, 140, '#6a994e');
  tri(c, 415, 190, 505, 190, 460, 140, '#ffffff');
  box(c, 0, 290, PW, 170, '#588157');
  box(c, 0, 290, PW, 12, '#74a06a');
  pine(c, 52, 330, 1.05, '#2d6a4f', '#40916c');
  pine(c, 118, 318, 0.8, '#2d6a4f', '#40916c');
  pine(c, 492, 326, 1.1, '#2d6a4f', '#40916c');
  pine(c, 430, 312, 0.72, '#2d6a4f', '#40916c');
  if (v === 0) pine(c, 356, 322, 0.62, '#2d6a4f', '#40916c'); // diff: pine gone
  // tent
  tri(c, 168, 402, 300, 402, 234, 298, v === 1 ? '#4361ee' : '#f2842c'); // diff: tent color
  tri(c, 206, 402, 262, 402, 234, 330, '#7a3b12');
  tri(c, 222, 402, 246, 402, 234, 352, '#3d2208');
  flag(c, 232, 258, 0.85, '#e63946');
  // campfire
  for (const dx of [-26, 0, 26]) {
    c.strokeStyle = '#6b4429'; c.lineWidth = 8; c.lineCap = 'round';
    c.beginPath(); c.moveTo(352 + dx, 428); c.lineTo(352 - dx * 0.4, 408); c.stroke();
  }
  tri(c, 330, 414, 374, 414, 352, 366, '#f4842c');
  tri(c, 340, 414, 364, 414, 352, v === 1 ? 392 : 380, '#ffd93d'); // diff: flame height
  disc(c, 352, 418, 20, 'rgba(255,160,60,.35)');
  // log bench + mug + backpack
  box(c, 96, 414, 96, 16, '#8a5a33');
  disc(c, 100, 422, 9, '#c98f4e'); disc(c, 188, 422, 9, '#c98f4e');
  if (v === 0) box(c, 128, 396, 15, 18, '#e63946'); // diff: mug missing
  box(c, 452, 392, 34, 42, v === 1 ? '#9b5de5' : '#2a9d8f'); // diff: backpack color
  box(c, 460, 404, 18, 20, 'rgba(0,0,0,.22)');
  // path + flowers + rabbit
  tri(c, 228, 460, 300, 460, 258, 404, '#d9c7a7');
  for (const [x, y, col] of [[70, 448, '#ef476f'], [150, 452, '#ffd166'], [410, 450, '#ef476f'], [516, 444, '#ffd166'], [322, 452, '#ffffff']]) {
    disc(c, x, y, 5, col); disc(c, x, y, 2, '#fff3b0');
  }
  if (v === 1) { // diff: rabbit appears
    c.fillStyle = '#e8e3d9';
    c.beginPath(); c.ellipse(508, 414, 20, 13, 0, 0, Math.PI * 2); c.fill();
    disc(c, 526, 402, 10, '#e8e3d9');
    c.beginPath(); c.ellipse(522, 380, 4.5, 15, -0.25, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.ellipse(532, 381, 4.5, 14, 0.3, 0, Math.PI * 2); c.fill();
    disc(c, 529, 400, 2, '#20242e');
  }
  bird(c, 330, 96, 0.9, '#386641');
  if (v === 0) bird(c, 382, 76, 0.7, '#386641'); // diff: second bird
}

/* ---------------- Level 3: Market Lane ---------------- */
function drawMarket(c, v) {
  skyWash(c, '#f9c784', '#fce8cd', '#fff3e0');
  disc(c, 500, 64, 32, '#ff9e5e');
  puff(c, 120, 54, 0.8, '#fff8ee');
  puff(c, 330, 40, 0.6, '#fff8ee');
  // row houses
  cottage(c, 18, 330, 118, 168, '#f2d5a7', '#b5654d', '#6d4c41', false);
  cottage(c, 150, 330, 118, 196, '#f7e8c9', '#8d5a97', v === 1 ? '#2a9d8f' : '#b23a48', false); // diff: door
  cottage(c, 282, 330, 118, 158, '#f2d5a7', '#38618c', '#6d4c41', false);
  cottage(c, 414, 330, 128, 186, '#f7e8c9', '#b5654d', '#38618c', v === 1); // diff: lit windows
  // bunting
  c.strokeStyle = '#6d4c41'; c.lineWidth = 2.5;
  c.beginPath(); c.moveTo(10, 128); c.quadraticCurveTo(280, 176, 550, 122); c.stroke();
  const cols = ['#e63946', '#f4d35e', '#2a9d8f', '#4361ee', '#f28482'];
  for (let i = 0; i < 11; i++) {
    const t = i / 10;
    const x = 22 + t * 516;
    const y = 130 + Math.sin(t * Math.PI) * 34 - t * 6;
    if (v === 1 && i === 5) continue; // diff: missing pennant
    tri(c, x - 11, y, x + 11, y, x, y + 24, cols[i % cols.length]);
  }
  // street
  box(c, 0, 330, PW, 130, '#cbb9a0');
  box(c, 0, 330, PW, 10, '#b7a48c');
  for (let x = 10; x < PW; x += 56) box(c, x, 392, 38, 5, 'rgba(90,70,50,.25)');
  // market stalls
  function stall(x, awning, goods) {
    box(c, x, 388, 118, 14, '#8a5a33');
    box(c, x + 6, 402, 10, 34, '#6b4429'); box(c, x + 102, 402, 10, 34, '#6b4429');
    for (let i = 0; i < 6; i++) box(c, x - 4 + i * 21, 322, 21, 34, i % 2 ? '#fff6e5' : awning);
    box(c, x - 4, 352, 126, 7, awning);
    goods.forEach((g, i) => {
      disc(c, x + 18 + (i % 4) * 28, 378 - Math.floor(i / 4) * 17, 10, g);
    });
  }
  stall(38, '#e63946', ['#f4842c', '#f4842c', '#ffd93d', '#f4842c', '#ffd93d', '#f4842c', '#f4842c', '#ffd93d']);
  stall(404, v === 1 ? '#2a9d8f' : '#4361ee', ['#9b5de5', '#e63946', '#9b5de5', '#e63946', '#e63946', '#9b5de5', '#e63946', '#9b5de5']); // diff: awning
  // bicycle-ish cart + crates + cat + balloons
  ring(c, 252, 428, 17, '#33415c', 4);
  ring(c, 312, 428, 17, '#33415c', 4);
  c.strokeStyle = v === 1 ? '#e63946' : '#2a9d8f'; c.lineWidth = 5; c.lineCap = 'round'; // diff: bike color
  c.beginPath(); c.moveTo(252, 428); c.lineTo(282, 396); c.lineTo(312, 428);
  c.moveTo(282, 396); c.lineTo(268, 428); c.moveTo(282, 396); c.lineTo(306, 392); c.stroke();
  box(c, 258, 384, 24, 7, '#5b3a24');
  box(c, 176, 404, 36, 32, '#c98f4e'); c.strokeStyle = '#8a5a33'; c.lineWidth = 3; c.strokeRect(176, 404, 36, 32);
  if (v === 0) cat(c, 352, 438, 0.85, '#e8a04c'); // diff: cat gone
  if (v === 0) { // diff: balloons missing
    c.strokeStyle = '#6d4c41'; c.lineWidth = 1.6;
    for (const [x, y] of [[508, 196], [532, 222], [488, 226]]) {
      c.beginPath(); c.moveTo(510, 300); c.quadraticCurveTo(x, y + 40, x, y + 18); c.stroke();
    }
    disc(c, 508, 196, 17, '#e63946'); disc(c, 532, 222, 15, '#f4d35e'); disc(c, 488, 226, 14, '#2a9d8f');
  }
  lampPost(c, 206, 438, 0.78, '#fff3b0');
}

/* ---------------- Level 4: Observatory Hill ---------------- */
function drawObservatory(c, v) {
  skyWash(c, '#1d2440', '#33406e', '#5b5f97');
  // stars
  const stars = [[40, 50], [110, 30], [180, 70], [250, 36], [320, 64], [400, 30], [470, 84], [520, 44], [80, 120], [210, 118], [360, 116], [500, 140], [150, 160], [440, 170]];
  stars.forEach(([x, y], i) => star(c, x, y, i % 3 === 0 ? 6 : 4, '#ffeeb0'));
  if (v === 1) star(c, 292, 150, 8, '#ffffff'); // diff: bright star
  // moon
  disc(c, 478, 74, 30, '#f7ead1');
  disc(c, 464, 64, 26, v === 1 ? '#232c4e' : '#2a3358'); // diff: crescent shadow (phase)
  disc(c, 488, 84, 5, 'rgba(180,160,120,.5)');
  // hills
  c.fillStyle = '#2e4a3e';
  c.beginPath(); c.moveTo(0, 330);
  c.quadraticCurveTo(150, 262, 300, 322); c.quadraticCurveTo(440, 372, 560, 318);
  c.lineTo(560, 460); c.lineTo(0, 460); c.closePath(); c.fill();
  c.fillStyle = '#24402f';
  c.beginPath(); c.moveTo(0, 392);
  c.quadraticCurveTo(200, 338, 380, 388); c.quadraticCurveTo(490, 416, 560, 396);
  c.lineTo(560, 460); c.lineTo(0, 460); c.closePath(); c.fill();
  // observatory dome + tower
  box(c, 196, 268, 128, 118, '#e8e0cf');
  box(c, 196, 268, 128, 12, '#cbbfa5');
  c.fillStyle = '#8d99ae';
  c.beginPath(); c.arc(260, 268, 66, Math.PI, 0); c.fill();
  box(c, 252, 196, 17, 74, '#5b6779'); // slit
  c.save();
  c.translate(260, 252); c.rotate(-0.62);
  box(c, -9, -96, 18, v === 1 ? 62 : 96, '#dfe6ee'); // diff: telescope length
  box(c, -13, -104, 26, 14, '#33415c');
  c.restore();
  box(c, 244, 332, 32, 54, '#5b3a24');
  disc(c, 268, 360, 3, '#f4d35e');
  box(c, 212, 296, 22, 22, '#ffd97a');
  if (v === 0) box(c, 288, 296, 22, 22, '#ffd97a'); // diff: window dark
  else box(c, 288, 296, 22, 22, '#33415c');
  // cottage + pines + fence
  cottage(c, 36, 404, 104, 92, '#f2e3c6', '#7a4a3a', '#5b3a24', true);
  if (v === 1) { // diff: chimney smoke
    puff(c, 118, 272, 0.42, 'rgba(240,240,245,.85)');
    puff(c, 136, 240, 0.34, 'rgba(240,240,245,.65)');
  }
  box(c, 104, 292, 16, 34, '#9a6a55');
  pine(c, 452, 404, 1.0, '#1e4634', '#2d6a4f');
  pine(c, 508, 392, 0.78, '#1e4634', '#2d6a4f');
  if (v === 0) pine(c, 398, 398, 0.66, '#1e4634', '#2d6a4f'); // diff: pine gone
  c.strokeStyle = '#a98467'; c.lineWidth = 5; c.lineCap = 'round';
  c.beginPath(); c.moveTo(330, 424); c.lineTo(540, 410); c.stroke();
  for (let x = 338; x <= 532; x += 32) box(c, x, 402 - (x - 338) * 0.07, 6, 34, '#a98467');
  // path lanterns + owl + telescope tripod guest
  lampPost(c, 168, 440, 0.72, '#ffe9a3');
  if (v === 0) { // diff: owl on fence
    disc(c, 470, 388, 13, '#b08968');
    disc(c, 465, 385, 4.5, '#fff6e5'); disc(c, 475, 385, 4.5, '#fff6e5');
    disc(c, 465, 385, 2, '#20242e'); disc(c, 475, 385, 2, '#20242e');
    tri(c, 466, 392, 474, 392, 470, 397, '#f4842c');
  }
  cat(c, 96, 442, 0.8, '#20242e');
  flag(c, 322, 300, 0.8, '#e63946');
}

const LEVELS = [
  {
    name: 'Harbor Dawn', draw: drawHarbor,
    diffs: [
      { x: 205, y: 112, r: 44, label: 'the small cloud' },
      { x: 372, y: 128, r: 30, label: 'the extra bird' },
      { x: 91, y: 175, r: 30, label: 'the lighthouse stripe' },
      { x: 240, y: 290, r: 52, label: 'the big sail' },
      { x: 517, y: 411, r: 34, label: 'the barrel' },
      { x: 128, y: 408, r: 38, label: 'the quay cat' },
      { x: 228, y: 242, r: 30, label: 'the boat pennant' },
    ],
  },
  {
    name: 'Pine Camp', draw: drawCamp,
    diffs: [
      { x: 356, y: 272, r: 42, label: 'the missing pine' },
      { x: 234, y: 350, r: 62, label: 'the tent colour' },
      { x: 352, y: 392, r: 36, label: 'the campfire flame' },
      { x: 135, y: 405, r: 28, label: 'the red mug' },
      { x: 469, y: 413, r: 36, label: 'the backpack' },
      { x: 514, y: 402, r: 40, label: 'the rabbit' },
      { x: 382, y: 76, r: 28, label: 'the second bird' },
    ],
  },
  {
    name: 'Market Lane', draw: drawMarket,
    diffs: [
      { x: 209, y: 308, r: 36, label: 'the middle door' },
      { x: 478, y: 196, r: 52, label: 'the lit windows' },
      { x: 280, y: 176, r: 34, label: 'the missing pennant' },
      { x: 463, y: 339, r: 56, label: 'the right awning' },
      { x: 282, y: 412, r: 46, label: 'the bicycle frame' },
      { x: 352, y: 416, r: 38, label: 'the market cat' },
      { x: 510, y: 212, r: 46, label: 'the balloons' },
    ],
  },
  {
    name: 'Observatory Hill', draw: drawObservatory,
    diffs: [
      { x: 292, y: 150, r: 30, label: 'the bright star' },
      { x: 472, y: 72, r: 42, label: 'the moon phase' },
      { x: 306, y: 196, r: 46, label: 'the telescope' },
      { x: 299, y: 307, r: 30, label: 'the dark window' },
      { x: 126, y: 256, r: 42, label: 'the chimney smoke' },
      { x: 398, y: 348, r: 40, label: 'the missing pine' },
      { x: 470, y: 388, r: 30, label: 'the owl' },
    ],
  },
];

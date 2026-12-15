'use strict';
/* Twin Pictures — a spot-the-difference game.
   Click a difference in either picture. Find all seven before the
   clock runs out; wrong clicks cost time, hints cost points. */

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');
const W = 1280, H = 720;
const PANEL_Y = 148;
const LEFT_X = 36, RIGHT_X = 684;
const LEVEL_TIME = 150;

const params = new URLSearchParams(location.search);
const shotMode = params.get('shot');

const game = {
  screen: 'title', // title | play | win | lose | complete
  level: 0,
  found: new Set(),
  score: 0,
  levelScore: 0,
  streak: 0,
  mistakes: 0,
  hintsLeft: 3,
  timeLeft: LEVEL_TIME,
  message: '',
  messageUntil: 0,
  marks: [], // {x,y,side,ok,at}
  hintAt: -1,
  hintUntil: 0,
  cursor: { side: 0, x: 280, y: 230, visible: false },
  startedAt: 0,
  totalTime: 0,
  best: Number(localStorage.getItem('twin-pictures-best') || 0),
  lastTickSecond: -1,
};

function level() { return LEVELS[game.level]; }
function remaining() { return level().diffs.length - game.found.size; }

function startLevel(index, keepScore) {
  game.level = ((index % LEVELS.length) + LEVELS.length) % LEVELS.length;
  game.found = new Set();
  game.streak = 0;
  game.mistakes = 0;
  game.hintsLeft = 3;
  game.timeLeft = LEVEL_TIME;
  game.levelScore = 0;
  game.marks = [];
  game.hintAt = -1;
  game.screen = 'play';
  game.startedAt = performance.now();
  say(level().name + ' — find ' + level().diffs.length + ' differences!');
}
function say(text, seconds) {
  game.message = text;
  game.messageUntil = performance.now() + (seconds || 2.6) * 1000;
}
function panelAt(mx, my) {
  if (my < PANEL_Y || my > PANEL_Y + PH) return null;
  if (mx >= LEFT_X && mx <= LEFT_X + PW) return { side: 0, x: mx - LEFT_X, y: my - PANEL_Y };
  if (mx >= RIGHT_X && mx <= RIGHT_X + PW) return { side: 1, x: mx - RIGHT_X, y: my - PANEL_Y };
  return null;
}
function guess(side, x, y) {
  if (game.screen !== 'play') return;
  SoundBox.unlock();
  const diffs = level().diffs;
  let bestIndex = -1, bestDist = 1e9;
  diffs.forEach((d, i) => {
    if (game.found.has(i)) return;
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist <= d.r && dist < bestDist) { bestDist = dist; bestIndex = i; }
  });
  if (bestIndex >= 0) {
    game.found.add(bestIndex);
    game.streak += 1;
    const gained = 100 + game.streak * 15 + Math.max(0, Math.round(game.timeLeft / 5));
    game.score += gained;
    game.levelScore += gained;
    game.marks.push({ x: diffs[bestIndex].x, y: diffs[bestIndex].y, side, ok: true, at: performance.now(), text: '+' + gained });
    SoundBox.found(game.streak);
    if (remaining() === 0) finishLevel(true);
    else say('Found ' + diffs[bestIndex].label + '!  ' + remaining() + ' to go.');
  } else {
    game.streak = 0;
    game.mistakes += 1;
    game.timeLeft = Math.max(0, game.timeLeft - 5);
    game.score = Math.max(0, game.score - 25);
    game.marks.push({ x, y, side, ok: false, at: performance.now(), text: '-5s' });
    SoundBox.wrong();
    say('Not there — minus five seconds.');
    if (game.timeLeft <= 0) finishLevel(false);
  }
}
function useHint() {
  if (game.screen !== 'play' || game.hintsLeft <= 0) return;
  const open = level().diffs.map((d, i) => i).filter((i) => !game.found.has(i));
  if (!open.length) return;
  game.hintsLeft -= 1;
  game.score = Math.max(0, game.score - 60);
  game.hintAt = open[Math.floor(Math.random() * open.length)];
  game.hintUntil = performance.now() + 2600;
  SoundBox.hint();
  say('Hint: look inside the pulsing ring. (' + game.hintsLeft + ' hints left)');
}
function finishLevel(won) {
  game.totalTime += LEVEL_TIME - game.timeLeft;
  if (won) {
    const bonus = Math.round(game.timeLeft) * 4 + (game.mistakes === 0 ? 250 : 0);
    game.score += bonus;
    game.levelScore += bonus;
    SoundBox.win();
    game.screen = game.level === LEVELS.length - 1 ? 'complete' : 'win';
    if (game.score > game.best) {
      game.best = game.score;
      localStorage.setItem('twin-pictures-best', String(game.best));
    }
  } else {
    game.screen = 'lose';
  }
}

/* ---------------- drawing ---------------- */
function roundRect(x, y, w, h, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}
function text(str, x, y, size, color, align, weight) {
  ctx.fillStyle = color;
  ctx.font = (weight || '700') + ' ' + size + 'px Georgia, serif';
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}
function drawPanel(side) {
  const ox = side === 0 ? LEFT_X : RIGHT_X;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.45)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;
  roundRect(ox - 6, PANEL_Y - 6, PW + 12, PH + 12, 14, '#f7ead1');
  ctx.restore();
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(ox, PANEL_Y, PW, PH, 9);
  ctx.clip();
  ctx.translate(ox, PANEL_Y);
  level().draw(ctx, side);
  // found markers ring both twins
  const now = performance.now();
  level().diffs.forEach((d, i) => {
    if (!game.found.has(i)) return;
    const pulse = 1 + Math.sin(now / 260 + i) * 0.05;
    ring(ctx, d.x, d.y, d.r * 0.72 * pulse, '#e63946', 5);
    ring(ctx, d.x, d.y, d.r * 0.72 * pulse, 'rgba(255,255,255,.85)', 2);
    disc(ctx, d.x + d.r * 0.52, d.y - d.r * 0.52, 13, '#2a9d5c');
    text('✓', d.x + d.r * 0.52, d.y - d.r * 0.52 + 1, 15, '#ffffff', 'center');
  });
  if (game.hintAt >= 0 && now < game.hintUntil && !game.found.has(game.hintAt)) {
    const d = level().diffs[game.hintAt];
    const r = 26 + Math.sin(now / 130) * 9;
    ring(ctx, d.x, d.y, r, '#ffd93d', 5);
    ring(ctx, d.x, d.y, r + 9, 'rgba(255,217,61,.45)', 3);
  }
  for (const m of game.marks) {
    if (m.side !== side) continue;
    const age = (now - m.at) / 1000;
    if (age > 1.15) continue;
    ctx.globalAlpha = 1 - age / 1.15;
    if (m.ok) {
      text(m.text, m.x, m.y - 34 - age * 34, 25, '#1d7a44', 'center');
    } else {
      ctx.strokeStyle = '#e63946'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(m.x - 15, m.y - 15); ctx.lineTo(m.x + 15, m.y + 15);
      ctx.moveTo(m.x + 15, m.y - 15); ctx.lineTo(m.x - 15, m.y + 15);
      ctx.stroke();
      text(m.text, m.x, m.y - 34 - age * 26, 22, '#e63946', 'center');
    }
    ctx.globalAlpha = 1;
  }
  if (game.cursor.visible && game.cursor.side === side && game.screen === 'play') {
    ring(ctx, game.cursor.x, game.cursor.y, 24, '#ffffff', 3);
    ring(ctx, game.cursor.x, game.cursor.y, 24, '#33415c', 1.4);
    disc(ctx, game.cursor.x, game.cursor.y, 3, '#e63946');
  }
  ctx.restore();
  text(side === 0 ? 'ORIGINAL' : 'TWIN', ox + PW / 2, PANEL_Y + PH + 30, 17, '#cdbfa5', 'center');
}
function drawHud() {
  text('TWIN PICTURES', 36, 42, 34, '#f7ead1', 'left');
  text('spot the difference', 38, 76, 17, '#9fb4d8', 'left', 'italic 400');
  // level tabs
  LEVELS.forEach((lv, i) => {
    const x = 400 + i * 118;
    roundRect(x, 22, 108, 42, 10, i === game.level ? '#e63946' : 'rgba(255,255,255,.10)');
    text((i + 1) + '  ' + lv.name.split(' ')[0], x + 54, 44, 16, '#ffffff', 'center');
  });
  text('SCORE ' + game.score, 1244, 36, 24, '#ffd93d', 'right');
  text('best ' + Math.max(game.best, game.score), 1244, 64, 15, '#9fb4d8', 'right', '400');
  // remaining counter, big and unmissable
  roundRect(486, 78, 308, 52, 14, '#f7ead1');
  text(remaining() + '  DIFFERENCE' + (remaining() === 1 ? '' : 'S') + ' LEFT', 640, 105, 25, '#26304d', 'center');
  // progress dots
  level().diffs.forEach((d, i) => {
    const x = 640 + (i - (level().diffs.length - 1) / 2) * 34;
    disc(ctx, x, PANEL_Y + PH + 30, 10, game.found.has(i) ? '#2a9d5c' : 'rgba(255,255,255,.22)');
    if (game.found.has(i)) text('✓', x, PANEL_Y + PH + 31, 12, '#fff', 'center');
  });
  // clock + hints + mistakes
  const mins = Math.floor(game.timeLeft / 60);
  const secs = String(Math.floor(game.timeLeft % 60)).padStart(2, '0');
  const urgent = game.timeLeft <= 20 && game.screen === 'play';
  text('⏱ ' + mins + ':' + secs, 36, 105, 27, urgent ? '#ff6b6b' : '#f7ead1', 'left');
  const barW = 300;
  roundRect(150, 96, barW, 16, 8, 'rgba(255,255,255,.16)');
  roundRect(150, 96, barW * Math.max(0, game.timeLeft / LEVEL_TIME), 16, 8, urgent ? '#e63946' : '#2a9d8f');
  text('💡 × ' + game.hintsLeft + '   ✕ ' + game.mistakes + (game.streak > 1 ? '   🔥 streak ' + game.streak : ''), 1244, 105, 20, '#f7ead1', 'right');
  if (performance.now() < game.messageUntil && game.screen === 'play') {
    text(game.message, 640, 688, 21, '#ffe9a3', 'center', 'italic 600');
  } else {
    text('Click a difference in either picture · H hint · R restart · arrows + Enter · M mute', 640, 688, 16, '#8fa3c8', 'center', '400');
  }
}
function overlayPanel(title, lines, button) {
  ctx.fillStyle = 'rgba(16,20,38,.62)';
  ctx.fillRect(0, 0, W, H);
  roundRect(340, 168, 600, 384, 22, '#f7ead1');
  roundRect(340, 168, 600, 384, 22, 'rgba(0,0,0,0)');
  text(title, 640, 228, 46, '#26304d', 'center');
  lines.forEach((line, i) => text(line, 640, 292 + i * 36, 21, '#4a5468', 'center', '400'));
  roundRect(500, 462, 280, 58, 14, '#e63946');
  text(button, 640, 492, 24, '#ffffff', 'center');
}
function draw() {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#1d2440');
  g.addColorStop(1, '#141a2e');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  drawHud();
  drawPanel(0);
  drawPanel(1);
  if (game.screen === 'title') {
    overlayPanel('Twin Pictures', [
      'Two pictures, seven sneaky changes.',
      'Click each difference in either picture.',
      'Wrong clicks cost 5 seconds. Hints cost 60 points.',
      'Four scenes: harbor, camp, market, observatory.',
    ], '▶  START  (Enter)');
  } else if (game.screen === 'win') {
    overlayPanel(level().name + ' solved! 🎉', [
      'All ' + level().diffs.length + ' differences found.',
      'Level score ' + game.levelScore + ' · mistakes ' + game.mistakes,
      'Total score ' + game.score,
    ], 'NEXT SCENE  (Enter)');
  } else if (game.screen === 'lose') {
    overlayPanel('Time up! ⏰', [
      remaining() + ' difference' + (remaining() === 1 ? ' was' : 's were') + ' still hiding.',
      'Score so far ' + game.score,
      'Sharp eyes grow with practice — go again!',
    ], 'TRY AGAIN  (Enter)');
  } else if (game.screen === 'complete') {
    overlayPanel('🏆 Master Spotter!', [
      'Every scene solved. Final score ' + game.score + '.',
      'Best score ' + game.best + '.',
      'Play again and beat your own record!',
    ], 'PLAY AGAIN  (Enter)');
  }
}

/* ---------------- loop + input ---------------- */
let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  if (game.screen === 'play' && !shotMode) {
    game.timeLeft -= dt;
    const whole = Math.ceil(game.timeLeft);
    if (whole !== game.lastTickSecond) {
      game.lastTickSecond = whole;
      if (whole <= 10 && whole > 0) SoundBox.tick();
    }
    if (game.timeLeft <= 0) { game.timeLeft = 0; finishLevel(false); }
  }
  draw();
  requestAnimationFrame(frame);
}
function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * W / rect.width,
    y: (event.clientY - rect.top) * H / rect.height,
  };
}
canvas.addEventListener('pointerdown', (event) => {
  const p = canvasPoint(event);
  SoundBox.unlock();
  if (game.screen !== 'play') {
    if (p.x > 500 && p.x < 780 && p.y > 462 && p.y < 520) advance();
    return;
  }
  // level tabs
  if (p.y > 22 && p.y < 64) {
    LEVELS.forEach((lv, i) => {
      const x = 400 + i * 118;
      if (p.x > x && p.x < x + 108) { SoundBox.click(); startLevel(i); }
    });
    return;
  }
  const hit = panelAt(p.x, p.y);
  if (hit) guess(hit.side, hit.x, hit.y);
});
function advance() {
  SoundBox.click();
  if (game.screen === 'title') { game.score = 0; game.totalTime = 0; startLevel(0); }
  else if (game.screen === 'win') startLevel(game.level + 1);
  else if (game.screen === 'lose') startLevel(game.level);
  else if (game.screen === 'complete') { game.score = 0; game.totalTime = 0; startLevel(0); }
}
window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'enter' && game.screen !== 'play') { advance(); return; }
  if (key === 'm') { say(SoundBox.toggleMute() ? 'Sound off.' : 'Sound on.'); return; }
  if (game.screen !== 'play') return;
  const step = event.shiftKey ? 42 : 16;
  if (key === 'h') useHint();
  else if (key === 'r') startLevel(game.level);
  else if (key >= '1' && key <= String(LEVELS.length)) startLevel(Number(key) - 1);
  else if (key.startsWith('arrow')) {
    event.preventDefault();
    game.cursor.visible = true;
    if (key === 'arrowleft') { game.cursor.x -= step; if (game.cursor.x < 0 && game.cursor.side === 1) { game.cursor.side = 0; game.cursor.x = PW - 8; } }
    if (key === 'arrowright') { game.cursor.x += step; if (game.cursor.x > PW && game.cursor.side === 0) { game.cursor.side = 1; game.cursor.x = 8; } }
    if (key === 'arrowup') game.cursor.y -= step;
    if (key === 'arrowdown') game.cursor.y += step;
    game.cursor.x = Math.max(0, Math.min(PW, game.cursor.x));
    game.cursor.y = Math.max(0, Math.min(PH, game.cursor.y));
  } else if (key === 'enter' && game.cursor.visible) {
    guess(game.cursor.side, game.cursor.x, game.cursor.y);
  }
});

/* Screenshot staging: ?shot=play|hint|win|title&level=0 */
if (shotMode) {
  const lv = Math.min(LEVELS.length - 1, Math.max(0, Number(params.get('level') || 0)));
  startLevel(lv);
  game.score = 1240;
  game.timeLeft = 96;
  if (shotMode === 'play' || shotMode === 'hint' || shotMode === 'win') {
    [0, 2, 4].forEach((i) => game.found.add(i));
    game.streak = 3;
  }
  if (shotMode === 'hint') {
    game.hintAt = 1;
    game.hintUntil = performance.now() + 60000;
    game.hintsLeft = 2;
    say('Hint: look inside the pulsing ring. (2 hints left)', 60);
  }
  if (shotMode === 'win') {
    LEVELS[lv].diffs.forEach((d, i) => game.found.add(i));
    game.levelScore = 1480;
    game.screen = 'win';
  }
  if (shotMode === 'title') game.screen = 'title';
  if (shotMode === 'play') say('Found the lighthouse stripe!  4 to go.', 60);
}
requestAnimationFrame(frame);

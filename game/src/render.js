// Skyroot Garden — all canvas drawing: sky island, beds, plants, HUD,
// seed + harvest inventories, season calendar, title and season-end screens.

import { CANVAS_W, CANVAS_H, COLS, ROWS, CROPS, SEASONS, SEASON_COLORS, DAYS_PER_SEASON, TOTAL_DAYS, seasonOfDay, dayInSeason, harvestValue } from './config.js';
import { cropById, seasonName, finalGrade } from './state.js';

export const BED = { x: 300, y: 210, w: 118, h: 96, gap: 14 };
export const END_DAY_BTN = { x: 1100, y: 12, w: 156, h: 40 };

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function plotRect(i) {
  const c = i % COLS, r = Math.floor(i / COLS);
  return { x: BED.x + c * (BED.w + BED.gap), y: BED.y + r * (BED.h + BED.gap), w: BED.w, h: BED.h };
}

export function plotAt(x, y) {
  for (let i = 0; i < COLS * ROWS; i++) {
    const p = plotRect(i);
    if (x >= p.x && x <= p.x + p.w && y >= p.y && y <= p.y + p.h) return i;
  }
  return -1;
}

// Draw one plant at growth stage 0..3, centred at (cx, baseY), size s.
export function drawPlant(ctx, crop, stage, cx, baseY, s) {
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.strokeStyle = crop.leaf; ctx.fillStyle = crop.leaf; ctx.lineWidth = Math.max(2, s * 0.07);
  if (stage === 0) {
    // sprout: two tiny leaves
    ctx.beginPath(); ctx.ellipse(-s * 0.12, -s * 0.08, s * 0.16, s * 0.08, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(s * 0.12, -s * 0.08, s * 0.16, s * 0.08, 0.5, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -s * (0.35 + stage * 0.22)); ctx.stroke();
    const leaves = stage === 1 ? 2 : 4;
    for (let k = 0; k < leaves; k++) {
      const a = (k / leaves) * Math.PI * 2 + 0.4;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * s * 0.2, -s * (0.25 + stage * 0.15) + Math.sin(a) * s * 0.08, s * 0.2, s * 0.09, a, 0, Math.PI * 2);
      ctx.fill();
    }
    if (stage >= 2) {
      ctx.fillStyle = '#fff8d6';
      ctx.beginPath(); ctx.arc(-s * 0.1, -s * 0.55, s * 0.09, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(s * 0.12, -s * 0.6, s * 0.09, 0, Math.PI * 2); ctx.fill();
    }
    if (stage >= 3) {
      ctx.fillStyle = crop.color;
      const fruit = crop.id === 'moonmelon' ? 0.3 : crop.id === 'starbean' ? 0.16 : 0.2;
      ctx.beginPath(); ctx.arc(-s * 0.14, -s * 0.42, s * fruit, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(s * 0.16, -s * 0.5, s * fruit, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(0, -s * 0.3, s * fruit * 0.9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.beginPath(); ctx.arc(-s * 0.18, -s * 0.46, s * 0.05, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
}

// The watering can, drawn in hand: used in the tool bar and at the cursor.
export function drawWateringCan(ctx, x, y, s, tilt = -0.35) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.fillStyle = '#3f8fd2';
  rr(ctx, -s * 0.5, -s * 0.35, s * 0.9, s * 0.6, s * 0.12); ctx.fill();
  ctx.fillStyle = '#2f6da8';
  rr(ctx, -s * 0.5, -s * 0.35, s * 0.9, s * 0.18, s * 0.08); ctx.fill();
  ctx.strokeStyle = '#2f6da8'; ctx.lineWidth = s * 0.1; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(s * 0.4, -s * 0.1); ctx.lineTo(s * 0.85, -s * 0.45); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-s * 0.5, -s * 0.05); ctx.quadraticCurveTo(-s * 0.85, -s * 0.2, -s * 0.7, s * 0.05); ctx.stroke();
  ctx.fillStyle = '#7ec8f2';
  ctx.beginPath(); ctx.arc(s * 0.88, -s * 0.48, s * 0.09, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawSky(ctx, game) {
  const season = seasonOfDay(Math.min(game.day, TOTAL_DAYS));
  const top = ['#bfe8ff', '#ffe9a8', '#ffd9a0', '#cfe4f7'][season];
  const g = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  g.addColorStop(0, top); g.addColorStop(0.6, '#e8f7ff'); g.addColorStop(1, '#cfe8c0');
  ctx.fillStyle = g; ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  // sun / moon and drifting clouds
  ctx.fillStyle = season === 0 ? '#fff3b0' : '#ffe27a';
  ctx.beginPath(); ctx.arc(90, 90, 42, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  for (const [cx, cy, s] of [[420, 80, 1], [900, 60, 0.7], [1150, 130, 0.9], [180, 180, 0.6]]) {
    ctx.beginPath(); ctx.ellipse(cx, cy, 70 * s, 20 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + 40 * s, cy + 8, 50 * s, 16 * s, 0, 0, Math.PI * 2); ctx.fill();
  }
  // floating island: grass top, dirt underside tapering to a point
  ctx.fillStyle = '#8a5a33';
  ctx.beginPath();
  ctx.moveTo(230, 640); ctx.lineTo(1050, 640); ctx.lineTo(960, 700); ctx.lineTo(640, 790); ctx.lineTo(320, 700); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6f4525';
  ctx.beginPath(); ctx.moveTo(320, 700); ctx.lineTo(960, 700); ctx.lineTo(640, 790); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#69b455';
  rr(ctx, 220, 610, 840, 44, 22); ctx.fill();
  ctx.fillStyle = '#8fd07a';
  rr(ctx, 220, 610, 840, 16, 8); ctx.fill();
}

function drawCalendar(ctx, game) {
  const x0 = 300, y0 = 80, cw = 26, ch = 20;
  ctx.font = 'bold 13px sans-serif';
  ctx.fillStyle = '#1d2b1a';
  ctx.fillText("Season calendar — one year, 28 days", x0, y0 - 6);
  for (let d = 1; d <= TOTAL_DAYS; d++) {
    const s = seasonOfDay(d);
    const x = x0 + (d - 1) * (cw + 2);
    ctx.fillStyle = d === game.day ? '#ffffff' : SEASON_COLORS[s];
    ctx.strokeStyle = d === game.day ? '#e63946' : '#1d2b1a';
    ctx.lineWidth = d === game.day ? 3 : 1;
    rr(ctx, x, y0, cw, ch, 4); ctx.fill(); ctx.stroke();
    if (d === game.day) {
      ctx.fillStyle = '#e63946';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText('▶', x + 8, y0 + 15);
    }
  }
  ctx.font = '13px sans-serif'; ctx.fillStyle = '#1d2b1a';
  SEASONS.forEach((name, i) => {
    ctx.fillStyle = SEASON_COLORS[i];
    ctx.fillRect(x0 + i * DAYS_PER_SEASON * (cw + 2), y0 + 26, 12, 12);
    ctx.fillStyle = '#1d2b1a';
    ctx.fillText(name, x0 + i * DAYS_PER_SEASON * (cw + 2) + 16, y0 + 36);
  });
}

function drawTopBar(ctx, game) {
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  rr(ctx, 8, 8, CANVAS_W - 16, 48, 10); ctx.fill();
  ctx.fillStyle = '#1d2b1a'; ctx.font = 'bold 22px sans-serif';
  ctx.fillText('🌱 Skyroot Garden', 20, 38);
  ctx.font = 'bold 17px sans-serif';
  ctx.fillText(`🪙 ${game.coins} coins`, 300, 37);
  ctx.fillText(`⭐ Score ${game.score}`, 470, 37);
  ctx.fillText(`Day ${Math.min(game.day, TOTAL_DAYS)} / ${TOTAL_DAYS} · ${seasonName(game)}`, 640, 37);
  ctx.fillText(game.weather === 'rainy' ? '🌧 Rainy' : game.weather === 'cloudy' ? '☁ Cloudy' : '☀ Sunny', 900, 37);
  ctx.fillStyle = '#2e7d32';
  rr(ctx, END_DAY_BTN.x, END_DAY_BTN.y, END_DAY_BTN.w, END_DAY_BTN.h, 8); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 16px sans-serif';
  ctx.fillText('End Day ⏭ (N)', END_DAY_BTN.x + 14, END_DAY_BTN.y + 26);
}

function drawSeedInventory(ctx, game) {
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  rr(ctx, 16, 66, 260, 330, 12); ctx.fill();
  ctx.fillStyle = '#1d2b1a'; ctx.font = 'bold 16px sans-serif';
  ctx.fillText('🎒 Seed inventory', 30, 90);
  ctx.font = '13px sans-serif'; ctx.fillStyle = '#555';
  ctx.fillText('Click a seed to plant it. Click', 30, 108);
  ctx.fillText('again (or B) to buy 1 more.', 30, 124);
  CROPS.forEach((crop, i) => {
    const y = 140 + i * 46;
    const sel = game.selectedSeed === crop.id;
    ctx.fillStyle = sel ? '#fff3c4' : '#f2f7ee';
    ctx.strokeStyle = sel ? '#e63946' : '#9db89a';
    ctx.lineWidth = sel ? 3 : 1;
    rr(ctx, 26, y, 240, 40, 8); ctx.fill(); ctx.stroke();
    drawPlant(ctx, crop, 3, 52, y + 36, 26);
    ctx.fillStyle = '#1d2b1a'; ctx.font = 'bold 14px sans-serif';
    ctx.fillText(crop.name, 72, y + 17);
    ctx.font = '12px sans-serif'; ctx.fillStyle = '#555';
    ctx.fillText(`${crop.cost}c · ${crop.days}d · ${SEASONS[crop.season]} ★`, 72, y + 33);
    ctx.fillStyle = '#1d2b1a'; ctx.font = 'bold 16px sans-serif';
    ctx.fillText(`×${game.seeds[crop.id] || 0}`, 228, y + 25);
  });
  // Tools: watering can in hand, harvest basket, spray
  ctx.fillStyle = '#1d2b1a'; ctx.font = 'bold 16px sans-serif';
  ctx.fillText('🧰 Tools (1–3)', 30, 382);
  const tools = [['can', 'Can [W]'], ['harvest', 'Basket [H]'], ['spray', 'Spray [P]']];
  tools.forEach(([id, label, key], i) => {
    const x = 26 + i * 82;
    const sel = game.tool === id;
    ctx.fillStyle = sel ? '#cfe8ff' : '#eef3ee';
    ctx.strokeStyle = sel ? '#2f6da8' : '#9db89a'; ctx.lineWidth = sel ? 3 : 1;
    rr(ctx, x, 392, 74, 56, 8); ctx.fill(); ctx.stroke();
    if (id === 'can') drawWateringCan(ctx, x + 37, 420, 34);
    else if (id === 'harvest') { ctx.font = '26px sans-serif'; ctx.fillText('🧺', x + 22, 428); }
    else { ctx.font = '26px sans-serif'; ctx.fillText('🧴', x + 22, 428); }
    ctx.fillStyle = '#1d2b1a'; ctx.font = '10px sans-serif';
    ctx.fillText(label, x + 4, 442);
  });
  ctx.fillStyle = '#1d2b1a'; ctx.font = '13px sans-serif';
  const toolHint = game.tool === 'can'
    ? ['Watering can in hand — click a bed', 'to water it. Crops grow only if', 'watered before night falls.']
    : game.tool === 'harvest'
      ? ['Harvest basket in hand — click', 'a READY crop to pick it. Same-', 'crop combos pay +5 coins.']
      : ['Pest spray in hand — click a', 'pest to squash it before it', 'eats your sprouts overnight.'];
  toolHint.forEach((line, i) => ctx.fillText(line, 30, 468 + i * 18));
}

function drawHarvestInventory(ctx, game) {
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  rr(ctx, 1096, 66, 168, 330, 12); ctx.fill();
  ctx.fillStyle = '#1d2b1a'; ctx.font = 'bold 16px sans-serif';
  ctx.fillText('🧺 Harvest', 1110, 90);
  CROPS.forEach((crop, i) => {
    const y = 104 + i * 40;
    drawPlant(ctx, crop, 3, 1130, y + 30, 24);
    ctx.fillStyle = '#1d2b1a'; ctx.font = '14px sans-serif';
    ctx.fillText(crop.name, 1150, y + 20);
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText(`×${game.harvest[crop.id] || 0}`, 1150, y + 36);
  });
  ctx.fillStyle = '#555'; ctx.font = '12px sans-serif';
  ctx.fillText('Harvest 3 of one crop', 1110, 330);
  ctx.fillText('in a day: combo +5!', 1110, 346);
  ctx.fillText(`Pests squashed: ${game.pestsSquashed}`, 1110, 366);
  ctx.fillText(`Planted: ${game.stats.planted}`, 1110, 382);
}

function drawBeds(ctx, game, mouse) {
  for (let i = 0; i < COLS * ROWS; i++) {
    const p = plotRect(i);
    const plot = game.plots[i];
    const wet = plot.moisture >= 30;
    ctx.fillStyle = wet ? '#5a3a22' : '#7a5230';
    rr(ctx, p.x, p.y, p.w, p.h, 10); ctx.fill();
    ctx.fillStyle = wet ? '#6b4630' : '#8a6038';
    rr(ctx, p.x + 5, p.y + 5, p.w - 10, p.h - 10, 8); ctx.fill();
    // moisture dots
    ctx.fillStyle = '#7ec8f2';
    const drops = Math.round(plot.moisture / 25);
    for (let d = 0; d < drops; d++) ctx.fillRect(p.x + 10 + d * 14, p.y + p.h - 12, 8, 4);
    if (plot.crop) {
      const crop = cropById(plot.crop);
      drawPlant(ctx, crop, plot.stage, p.x + p.w / 2, p.y + p.h - 14, 46);
      if (plot.ready) {
        ctx.fillStyle = '#ffd23f'; ctx.font = 'bold 13px sans-serif';
        ctx.fillText('READY!', p.x + 34, p.y + 18);
      } else {
        ctx.fillStyle = '#fff'; ctx.font = 'bold 12px sans-serif';
        ctx.fillText(`stage ${plot.stage + 1}/4`, p.x + 10, p.y + 18);
      }
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.font = '13px sans-serif';
      ctx.fillText('empty bed', p.x + 26, p.y + 52);
    }
    if (plot.pest) {
      ctx.fillStyle = '#e63946';
      ctx.beginPath(); ctx.arc(p.x + p.w - 20, p.y + 22, 15, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = 'bold 13px sans-serif';
      ctx.fillText('🐛', p.x + p.w - 30, p.y + 27);
      ctx.fillStyle = '#e63946';
      rr(ctx, p.x + 8, p.y + p.h - 22, 102, 18, 6); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = 'bold 11px sans-serif';
      ctx.fillText(plot.pest + '! Click it!', p.x + 12, p.y + p.h - 9);
    }
    // hover highlight + tool hint
    if (mouse && mouse.x >= p.x && mouse.x <= p.x + p.w && mouse.y >= p.y && mouse.y <= p.y + p.h) {
      ctx.strokeStyle = '#e63946'; ctx.lineWidth = 3;
      rr(ctx, p.x - 2, p.y - 2, p.w + 4, p.h + 4, 12); ctx.stroke();
    }
  }
  // watering can follows the cursor when it is the active tool
  if (mouse && game.tool === 'can' && !game.over) drawWateringCan(ctx, mouse.x, mouse.y - 6, 30);
}

function drawLog(ctx, game) {
  ctx.fillStyle = 'rgba(20,30,18,0.85)';
  rr(ctx, 16, 700, 1248, 84, 10); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = '14px sans-serif';
  game.log.slice(-2).forEach((line, i) => ctx.fillText('• ' + line, 30, 726 + i * 22));
  ctx.fillStyle = '#ffd23f'; ctx.font = 'bold 13px sans-serif';
  ctx.fillText('Keys: 1–5 seeds · W can · H basket · P spray · B buy seed · N end day · R restart · M mute', 30, 774);
}

function drawTitle(ctx, game) {
  ctx.fillStyle = 'rgba(10,25,40,0.55)'; ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = '#fff'; ctx.textAlign = 'center';
  ctx.font = 'bold 64px sans-serif';
  ctx.fillText('🌱 Skyroot Garden', CANVAS_W / 2, 250);
  ctx.font = '24px sans-serif';
  ctx.fillText('A floating-island garden, one year, 28 days.', CANVAS_W / 2, 300);
  ctx.fillText('Plant in season, water every night, squash the pests,', CANVAS_W / 2, 336);
  ctx.fillText('and harvest combos for the biggest score.', CANVAS_W / 2, 370);
  ctx.font = 'bold 22px sans-serif'; ctx.fillStyle = '#ffd23f';
  ctx.fillText('Click or press Space to start gardening', CANVAS_W / 2, 440);
  ctx.textAlign = 'left';
}

function drawGameOver(ctx, game) {
  ctx.fillStyle = 'rgba(10,25,40,0.7)'; ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = '#fff'; ctx.textAlign = 'center';
  ctx.font = 'bold 52px sans-serif';
  ctx.fillText('🌻 The Year Is Done!', CANVAS_W / 2, 220);
  ctx.font = 'bold 30px sans-serif'; ctx.fillStyle = '#ffd23f';
  ctx.fillText(`Final score: ${game.score}`, CANVAS_W / 2, 290);
  ctx.fillStyle = '#fff'; ctx.font = '26px sans-serif';
  ctx.fillText(`Grade: ${finalGrade(game)}`, CANVAS_W / 2, 336);
  ctx.font = '20px sans-serif';
  ctx.fillText(`Harvested ${game.stats.harvested} crops · planted ${game.stats.planted} · watered ${game.stats.watered} · pests squashed ${game.pestsSquashed}`, CANVAS_W / 2, 380);
  ctx.fillText(`Best combo ${game.stats.bestCombo} · coins left ${game.coins}`, CANVAS_W / 2, 414);
  ctx.font = 'bold 22px sans-serif'; ctx.fillStyle = '#ffd23f';
  ctx.fillText('Press R to plant a new year', CANVAS_W / 2, 480);
  ctx.textAlign = 'left';
}

export function render(ctx, game, mouse) {
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  drawSky(ctx, game);
  drawTopBar(ctx, game);
  drawCalendar(ctx, game);
  drawSeedInventory(ctx, game);
  drawHarvestInventory(ctx, game);
  drawBeds(ctx, game, mouse);
  drawLog(ctx, game);
  if (!game.started) drawTitle(ctx, game);
  else if (game.over) drawGameOver(ctx, game);
}

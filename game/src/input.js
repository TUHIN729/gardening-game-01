// Skyroot Garden — mouse and keyboard input: tool selection, planting,
// watering, harvesting, pest squashing, buying seeds, ending the day.

import { CROPS } from './config.js';
import { END_DAY_BTN, plotAt } from './render.js';
import { plantSeed, waterPlot, harvestPlot, squashPest, buySeed, endDay } from './state.js';

export function seedRowAt(x, y) {
  if (x < 26 || x > 266) return -1;
  for (let i = 0; i < CROPS.length; i++) {
    const top = 140 + i * 46;
    if (y >= top && y <= top + 40) return i;
  }
  return -1;
}

export function toolAt(x, y) {
  if (y < 392 || y > 448) return null;
  const tools = ['can', 'harvest', 'spray'];
  for (let i = 0; i < 3; i++) {
    const left = 26 + i * 82;
    if (x >= left && x <= left + 74) return tools[i];
  }
  return null;
}

export function applyToolAt(game, x, y, sfx) {
  const plot = plotAt(x, y);
  if (plot >= 0) {
    const p = game.plots[plot];
    if (p.pest) { squashPest(game, plot); sfx('squash'); return; }
    if (p.crop === null) { if (plantSeed(game, plot)) sfx('plant'); return; }
    if (game.tool === 'can') { if (waterPlot(game, plot)) sfx('water'); }
    else if (game.tool === 'harvest') { if (harvestPlot(game, plot)) sfx('harvest'); }
    else if (game.tool === 'spray') { if (squashPest(game, plot)) sfx('squash'); }
    return;
  }
  const seed = seedRowAt(x, y);
  if (seed >= 0) {
    const crop = CROPS[seed];
    if (game.selectedSeed === crop.id) { if (buySeed(game, crop.id)) sfx('buy'); }
    else { game.selectedSeed = crop.id; game.tool = 'can'; sfx('select'); }
    return;
  }
  const tool = toolAt(x, y);
  if (tool) { game.tool = tool; sfx('select'); return; }
  if (x >= END_DAY_BTN.x && x <= END_DAY_BTN.x + END_DAY_BTN.w && y >= END_DAY_BTN.y && y <= END_DAY_BTN.y + END_DAY_BTN.h) {
    endDay(game); sfx('day');
  }
}

export function handleKey(game, key, sfx) {
  const k = key.toLowerCase();
  if (!game.started) { if (k === ' ' || k === 'enter') { game.started = true; sfx('start'); } return; }
  if (game.over) { if (k === 'r') return 'restart'; return; }
  if (k >= '1' && k <= '5') { game.selectedSeed = CROPS[Number(k) - 1].id; game.tool = 'can'; sfx('select'); }
  else if (k === 'w') { game.tool = 'can'; sfx('select'); }
  else if (k === 'h') { game.tool = 'harvest'; sfx('select'); }
  else if (k === 'p') { game.tool = 'spray'; sfx('select'); }
  else if (k === 'b') { if (buySeed(game, game.selectedSeed)) sfx('buy'); }
  else if (k === 'n') { endDay(game); sfx('day'); }
  else if (k === 'm') { game.muted = !game.muted; }
  else if (k === 'r') { return 'restart'; }
  return null;
}

// Skyroot Garden — game state and rules: planting, watering, growth, pests,
// harvest, combos, seasons and the end-of-year score. Pure logic, no drawing.

import {
  COLS, ROWS, CROPS, SEASONS, DAYS_PER_SEASON, TOTAL_DAYS, START_COINS,
  START_SEEDS, WATER_PER_CAN, GROW_MOISTURE, PEST_NAMES, WEATHERS,
  seasonOfDay, growthDays, harvestValue, COMBO_BONUS,
} from './config.js';

// Deterministic RNG so screenshots and play-tests reproduce from a seed.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function newPlot() {
  return { crop: null, stage: 0, growth: 0, moisture: 0, pest: null, ready: false };
}

export function createGame(seed = 1) {
  const rng = mulberry32(seed);
  const plots = [];
  for (let i = 0; i < COLS * ROWS; i++) plots.push(newPlot());
  return {
    seed, rng,
    day: 1, coins: START_COINS, score: 0,
    seeds: { ...START_SEEDS },
    harvest: Object.fromEntries(CROPS.map((c) => [c.id, 0])),
    plots, pestsSquashed: 0, harvestedToday: {},
    selectedSeed: CROPS[0].id, tool: 'can', // tools: 'can' | 'harvest' | 'spray'
    weather: 'sunny', log: ['Welcome to Skyroot Garden!', 'Pick a seed, plant it, water it.'],
    over: false, started: false, muted: false,
    stats: { planted: 0, watered: 0, harvested: 0, bestCombo: 0 },
  };
}

export function seasonName(game) { return SEASONS[seasonOfDay(Math.min(game.day, TOTAL_DAYS))]; }
export function cropById(id) { return CROPS.find((c) => c.id === id); }

export function addLog(game, text) {
  game.log.push(text);
  if (game.log.length > 3) game.log.shift();
}

export function buySeed(game, id) {
  const crop = cropById(id);
  if (!crop || game.over) return false;
  if (game.coins < crop.cost) { addLog(game, `Not enough coins for ${crop.name} seeds.`); return false; }
  game.coins -= crop.cost;
  game.seeds[id] = (game.seeds[id] || 0) + 1;
  addLog(game, `Bought 1 ${crop.name} seed for ${crop.cost} coins.`);
  return true;
}

export function plantSeed(game, index) {
  const plot = game.plots[index];
  if (!plot || game.over || plot.crop) return false;
  if ((game.seeds[game.selectedSeed] || 0) <= 0) {
    addLog(game, `Out of ${cropById(game.selectedSeed).name} seeds — buy more!`);
    return false;
  }
  const crop = cropById(game.selectedSeed);
  game.seeds[game.selectedSeed]--;
  plot.crop = crop.id;
  plot.stage = 0; plot.growth = 0; plot.ready = false;
  game.stats.planted++;
  game.score += 1;
  addLog(game, `Planted ${crop.name} (${crop.season === seasonOfDay(game.day) ? 'in season — grows fast!' : 'out of season — slow'})`);
  return true;
}

export function waterPlot(game, index) {
  const plot = game.plots[index];
  if (!plot || game.over) return false;
  plot.moisture = Math.min(100, plot.moisture + WATER_PER_CAN);
  game.stats.watered++;
  game.score += 1;
  addLog(game, 'Splish! Watered the bed.');
  return true;
}

export function squashPest(game, index) {
  const plot = game.plots[index];
  if (!plot || !plot.pest) return false;
  addLog(game, `Squashed a ${plot.pest}! +2 score.`);
  plot.pest = null;
  game.pestsSquashed++;
  game.score += 2;
  return true;
}

export function harvestPlot(game, index) {
  const plot = game.plots[index];
  if (!plot || game.over || !plot.crop || !plot.ready) return false;
  const crop = cropById(plot.crop);
  const count = (game.harvestedToday[crop.id] || 0) + 1;
  game.harvestedToday[crop.id] = count;
  const combo = count >= 3 ? COMBO_BONUS : 0;
  const value = harvestValue(crop, game.day) + combo;
  game.coins += value;
  game.score += value;
  game.harvest[crop.id]++;
  game.stats.harvested++;
  if (count >= 3) game.stats.bestCombo = Math.max(game.stats.bestCombo, count);
  addLog(game, `Harvested ${crop.name} for ${value} coins${combo ? ` (combo +${combo})` : ''}!`);
  game.plots[index] = newPlot();
  game.plots[index].moisture = 25; // tilled soil keeps a little damp
  return true;
}

// One night passes: crops grow if watered, pests chew, weather is rolled.
export function endDay(game) {
  if (game.over) return;
  const rng = game.rng;
  game.harvestedToday = {};
  // Pests left alive chew a stage off their crop (or kill a sprout).
  for (const plot of game.plots) {
    if (plot.pest && plot.crop) {
      plot.stage = Math.max(0, plot.stage - 1);
      plot.ready = false;
      plot.growth = 0;
      if (plot.stage === 0 && plot.growth === 0 && rng() < 0.5) {
        addLog(game, `A ${plot.pest} ate a sprout!`);
        plot.crop = null;
      }
      plot.pest = null;
    }
  }
  // Growth: a watered crop advances one stage.
  for (const plot of game.plots) {
    if (!plot.crop) continue;
    const crop = cropById(plot.crop);
    const need = growthDays(crop, game.day);
    if (plot.moisture >= GROW_MOISTURE) {
      plot.growth++;
      if (plot.growth >= need) { plot.stage = Math.min(3, plot.stage + 1); plot.growth = 0; }
    }
    plot.moisture = Math.max(0, plot.moisture - 35);
    if (plot.stage >= 3) plot.ready = true;
  }
  // Weather for the new day; rain waters every bed.
  game.weather = WEATHERS[Math.floor(rng() * WEATHERS.length)];
  game.day++;
  if (game.weather === 'rainy') {
    for (const plot of game.plots) plot.moisture = Math.min(100, plot.moisture + 40);
    addLog(game, 'Rain overnight — every bed is damp.');
  }
  // Pests arrive on the new day (more in later seasons).
  const pestCount = game.day > TOTAL_DAYS ? 0 : 1 + (rng() < 0.35 + seasonOfDay(game.day) * 0.1 ? 1 : 0);
  const grown = game.plots.map((p, i) => (p.crop && !p.pest ? i : -1)).filter((i) => i >= 0);
  for (let k = 0; k < pestCount && grown.length > 0; k++) {
    const idx = grown.splice(Math.floor(rng() * grown.length), 1)[0];
    game.plots[idx].pest = PEST_NAMES[Math.floor(rng() * PEST_NAMES.length)];
  }
  if (game.day > TOTAL_DAYS) {
    game.over = true;
    game.score += game.coins; // leftover coins count toward the final score
    addLog(game, `Year complete! Final score ${game.score}.`);
  } else {
    addLog(game, `Day ${game.day} — ${seasonName(game)}, ${game.weather}.`);
  }
}

export function finalGrade(game) {
  if (game.score >= 400) return 'S — Master Gardener';
  if (game.score >= 280) return 'A — Sky Farmer';
  if (game.score >= 180) return 'B — Green Thumb';
  if (game.score >= 100) return 'C — Sprout Keeper';
  return 'D — Keep Digging';
}

// Skyroot Garden — deterministic screenshot scenes (?shot=...&seed=7).
// Each scene sets up a fixed game state so the shots are reproducible.

import { createGame, plantSeed, waterPlot, endDay, harvestPlot } from './state.js';
import { CROPS } from './config.js';

function plantAt(game, seedId, index, water = true) {
  game.selectedSeed = seedId;
  plantSeed(game, index);
  if (water) waterPlot(game, index);
}

// Grow a plot to a target stage by simulating watered days.
function growTo(game, index, stage) {
  const plot = game.plots[index];
  if (!plot.crop) return;
  for (let n = 0; n < 12 && plot.stage < stage; n++) {
    plot.moisture = 100;
    // simulate one night for this plot only
    const crop = CROPS.find((c) => c.id === plot.crop);
    const need = Math.max(1, crop.days - 1);
    plot.growth++;
    if (plot.growth >= need) { plot.stage = Math.min(3, plot.stage + 1); plot.growth = 0; }
    if (plot.stage >= 3) plot.ready = true;
  }
}

export function setupShot(name, seed) {
  const game = createGame(seed);
  game.started = true;
  if (name === 'start') {
    // Day 1, Spring: empty beds, watering can in hand, seeds in the bag.
    game.tool = 'can';
    game.selectedSeed = 'sunpepper';
    return game;
  }
  if (name === 'water') {
    // Mid-Summer, day 12: beds showing every growth stage, can in hand.
    game.day = 12;
    const plan = [
      ['sunpepper', 0, 3], ['moonmelon', 1, 2], ['starbean', 2, 1],
      ['cloudberry', 3, 3], ['snowturnip', 4, 0], ['sunpepper', 5, 2],
      ['moonmelon', 6, 1], ['starbean', 7, 3], ['cloudberry', 8, 0],
      ['snowturnip', 9, 2], ['sunpepper', 10, 1], ['moonmelon', 11, 3],
    ];
    for (const [id, i, stage] of plan) { plantAt(game, id, i); growTo(game, i, stage); }
    game.plots[13].moisture = 0;
    game.tool = 'can';
    game.coins = 64; game.score = 128;
    game.harvest = { sunpepper: 2, moonmelon: 1, starbean: 0, cloudberry: 1, snowturnip: 0 };
    return game;
  }
  if (name === 'pest') {
    // Autumn, day 18: ripe crops, pests chewing, harvest basket ready.
    game.day = 18;
    const plan = [
      ['starbean', 0, 3], ['cloudberry', 1, 3], ['moonmelon', 2, 3],
      ['sunpepper', 3, 2], ['snowturnip', 4, 3], ['starbean', 5, 1],
    ];
    for (const [id, i, stage] of plan) { plantAt(game, id, i); growTo(game, i, stage); }
    game.plots[1].pest = 'Aphid';
    game.plots[4].pest = 'Snail';
    game.tool = 'harvest';
    game.coins = 112; game.score = 236;
    game.harvest = { sunpepper: 5, moonmelon: 3, starbean: 2, cloudberry: 4, snowturnip: 1 };
    game.pestsSquashed = 3;
    return game;
  }
  if (name === 'end') {
    // Season-end: the year is complete, final score on screen.
    game.day = 29;
    game.over = true;
    game.coins = 96; game.score = 412;
    game.stats = { planted: 34, watered: 58, harvested: 27, bestCombo: 4 };
    game.harvest = { sunpepper: 8, moonmelon: 6, starbean: 5, cloudberry: 5, snowturnip: 3 };
    game.pestsSquashed = 9;
    const plan = [['sunpepper', 0, 3], ['moonmelon', 2, 2], ['starbean', 5, 3]];
    for (const [id, i, stage] of plan) { plantAt(game, id, i); growTo(game, i, stage); }
    return game;
  }
  return game;
}

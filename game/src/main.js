// Skyroot Garden — boot, game loop, input wiring and ?shot= scenes.

import { CANVAS_W, CANVAS_H } from './config.js';
import { createGame } from './state.js';
import { render } from './render.js';
import { applyToolAt, handleKey } from './input.js';
import { playSound } from './audio.js';
import { setupShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || '1') || 1;
const shot = params.get('shot');

let game = shot ? setupShot(shot, seed) : createGame(seed);
let mouse = { x: -100, y: -100 };
// Debug hook for automated play-tests (read-only state inspection).
window.Skyroot = { get game() { return game; } };

function sfx(name) { playSound(name, game.muted); }

function toGameCoords(e) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - r.left) / r.width) * CANVAS_W,
    y: ((e.clientY - r.top) / r.height) * CANVAS_H,
  };
}

canvas.addEventListener('mousemove', (e) => { mouse = toGameCoords(e); });
canvas.addEventListener('click', (e) => {
  if (!game.started) { game.started = true; sfx('start'); return; }
  if (game.over) return;
  const p = toGameCoords(e);
  applyToolAt(game, p.x, p.y, sfx);
});
window.addEventListener('keydown', (e) => {
  if (e.key === ' ') e.preventDefault();
  const action = handleKey(game, e.key, sfx);
  if (action === 'restart') { game = createGame(seed); game.started = true; sfx('start'); }
});

function frame() {
  render(ctx, game, mouse);
  if (statusEl) {
    statusEl.textContent = `Skyroot Garden: day ${game.day}, ${game.coins} coins, score ${game.score}. ` +
      (game.over ? 'Year complete.' : 'Plant seeds, water, harvest.');
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

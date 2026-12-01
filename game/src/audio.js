// Skyroot Garden — tiny synthesized sound effects (WebAudio, no audio files).

let ctx = null;

function audioCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, vol, when = 0) {
  const ac = audioCtx();
  if (!ac) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(vol, ac.currentTime + when);
  gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + when + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(ac.currentTime + when);
  osc.stop(ac.currentTime + when + dur);
}

// playSound(name, muted): one short blip per game action.
export function playSound(name, muted) {
  if (muted) return;
  try {
    if (name === 'plant') tone(520, 0.12, 'sine', 0.15);
    else if (name === 'water') { tone(900, 0.08, 'sine', 0.08); tone(700, 0.12, 'sine', 0.08, 0.07); }
    else if (name === 'harvest') { tone(660, 0.1, 'triangle', 0.18); tone(880, 0.14, 'triangle', 0.18, 0.09); }
    else if (name === 'squash') tone(180, 0.1, 'square', 0.12);
    else if (name === 'buy') tone(1200, 0.08, 'sine', 0.12);
    else if (name === 'select') tone(440, 0.05, 'sine', 0.08);
    else if (name === 'day') { tone(392, 0.12, 'sine', 0.12); tone(523, 0.18, 'sine', 0.12, 0.1); }
    else if (name === 'start') { tone(523, 0.1, 'triangle', 0.15); tone(659, 0.1, 'triangle', 0.15, 0.09); tone(784, 0.16, 'triangle', 0.15, 0.18); }
  } catch (e) { /* audio is decoration; never break the game */ }
}

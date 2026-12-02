// Tiny WebAudio feedback: a soft chime when a word grows, a low thud when
// one is refused. Sound is a garnish; the game is fully readable silent.

let context = null;

function ensureContext() {
  if (context !== null) return context;
  try {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    context = new AudioCtor();
  } catch {
    return null;
  }
  return context;
}

function tone(frequency, seconds, type, gainValue, delay) {
  const ctx = ensureContext();
  if (ctx === null) return;
  const start = ctx.currentTime + delay;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(gainValue, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  oscillator.connect(gain).connect(ctx.destination);
  oscillator.start(start);
  oscillator.stop(start + seconds);
}

export function playGrow() {
  tone(523.25, 0.12, 'sine', 0.08, 0);
  tone(659.25, 0.12, 'sine', 0.08, 0.07);
  tone(783.99, 0.18, 'sine', 0.07, 0.14);
}

export function playRefuse() {
  tone(146.83, 0.16, 'triangle', 0.09, 0);
}

export function playTile() {
  tone(392, 0.05, 'sine', 0.04, 0);
}

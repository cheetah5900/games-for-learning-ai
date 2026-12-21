let ctx = null;
let muted = false;

function ensureCtx() {
  if (muted) return null;
  if (!ctx && typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext)) {
    const AC = window.AudioContext || window.webkitAudioContext;
    ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

function tone(freq, dur = 0.09, type = 'triangle', gainVal = 0.07, slideTo = null) {
  const c = ensureCtx();
  if (!c) return;
  try {
    const now = c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur);
    g.gain.setValueAtTime(gainVal, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(now);
    osc.stop(now + dur);
  } catch {
    // Ignore autoplay errors
  }
}

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function playSfx(name, detail = {}) {
  if (muted) return;
  if (name === 'play-card') {
    tone(420, 0.08, 'triangle', 0.08, 680);
  } else if (name === 'end-turn') {
    if (detail.oomTriggered || detail.timeoutTriggered) {
      tone(150, 0.25, 'sawtooth', 0.09, 75);
    } else if (detail.driftBlocked) {
      tone(660, 0.1, 'square', 0.06, 990);
      setTimeout(() => tone(880, 0.14, 'triangle', 0.08), 80);
    } else {
      tone(240, 0.12, 'square', 0.06, 170);
    }
  } else if (name === 'won') {
    tone(523, 0.1, 'triangle', 0.09);
    setTimeout(() => tone(659, 0.1, 'triangle', 0.09), 90);
    setTimeout(() => tone(784, 0.18, 'triangle', 0.1), 180);
  } else if (name === 'lost') {
    tone(300, 0.16, 'sawtooth', 0.08, 160);
    setTimeout(() => tone(180, 0.24, 'sawtooth', 0.08, 90), 140);
  }
}

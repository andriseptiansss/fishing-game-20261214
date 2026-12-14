// Tiny WebAudio synth: splashes, bites and catches, no audio files.

let ctx = null;

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, dur, type = "sine", gain = 0.12, slideTo = null, delay = 0) {
  const ac = ensureCtx();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noiseBurst(dur, gain = 0.08, delay = 0) {
  const ac = ensureCtx();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const buffer = ac.createBuffer(1, Math.ceil(ac.sampleRate * dur), ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 900;
  const g = ac.createGain();
  g.gain.value = gain;
  src.connect(filter).connect(g).connect(ac.destination);
  src.start(t0);
}

export function playEvent(kind) {
  switch (kind) {
    case "cast": tone(500, 0.25, "sine", 0.06, 900); break;
    case "splash": noiseBurst(0.22, 0.1); tone(220, 0.18, "sine", 0.05, 110); break;
    case "nibble": tone(700, 0.07, "triangle", 0.06); tone(700, 0.07, "triangle", 0.06, null, 0.12); break;
    case "bite": tone(1180, 0.16, "square", 0.07); tone(1180, 0.16, "square", 0.07, null, 0.18); noiseBurst(0.15, 0.08); break;
    case "hook": tone(330, 0.2, "triangle", 0.1, 660); break;
    case "surge": tone(180, 0.3, "sawtooth", 0.045, 120); break;
    case "catch":
      [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, "triangle", 0.1, null, i * 0.09));
      noiseBurst(0.3, 0.07);
      break;
    case "escape": tone(420, 0.35, "sine", 0.08, 160); break;
    case "buy": tone(880, 0.1, "triangle", 0.08); tone(1320, 0.14, "triangle", 0.08, null, 0.08); break;
    case "deny": tone(160, 0.18, "square", 0.06); break;
    case "bait": tone(600, 0.08, "triangle", 0.06); break;
    case "day": [392, 523, 659].forEach((f, i) => tone(f, 0.25, "triangle", 0.09, null, i * 0.11)); break;
    case "gameover": [392, 330, 262].forEach((f, i) => tone(f, 0.35, "sine", 0.09, null, i * 0.16)); break;
    default: break;
  }
}

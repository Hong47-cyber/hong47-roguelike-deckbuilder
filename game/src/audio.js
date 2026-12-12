// All sound is synthesized with WebAudio — no files, no network. A soft
// harbour palette: paper shuffles, a low bell, wood and glass knocks.

let ctx = null;
let master = null;

function ensureContext() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.32;
  master.connect(ctx.destination);
  return ctx;
}

function tone(freq, { type = 'sine', dur = 0.18, gain = 0.5, slide = 0, delay = 0 } = {}) {
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const env = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  env.gain.setValueAtTime(0, t0);
  env.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(env).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst({ dur = 0.12, gain = 0.3, freq = 1800, delay = 0 } = {}) {
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const buffer = ac.createBuffer(1, Math.ceil(ac.sampleRate * dur), ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const source = ac.createBufferSource();
  source.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const env = ac.createGain();
  env.gain.value = gain;
  source.connect(filter).connect(env).connect(master);
  source.start(t0);
}

export const sfx = {
  unlock() { ensureContext(); },
  cardPlay() { noiseBurst({ dur: 0.09, freq: 2400, gain: 0.22 }); tone(520, { type: 'triangle', dur: 0.1, gain: 0.16 }); },
  hit() { noiseBurst({ dur: 0.14, freq: 500, gain: 0.4 }); tone(120, { type: 'square', dur: 0.12, gain: 0.18, slide: -50 }); },
  block() { tone(340, { type: 'triangle', dur: 0.14, gain: 0.3 }); tone(510, { type: 'triangle', dur: 0.1, gain: 0.16, delay: 0.03 }); },
  hurt() { tone(180, { type: 'sawtooth', dur: 0.22, gain: 0.22, slide: -80 }); },
  poison() { tone(760, { type: 'sine', dur: 0.2, gain: 0.18, slide: -420 }); },
  draw() { noiseBurst({ dur: 0.07, freq: 3000, gain: 0.13 }); },
  coin() { tone(1320, { type: 'square', dur: 0.07, gain: 0.1 }); tone(1760, { type: 'square', dur: 0.12, gain: 0.1, delay: 0.06 }); },
  bell() { tone(392, { dur: 0.9, gain: 0.3 }); tone(587, { dur: 0.7, gain: 0.14 }); tone(1175, { dur: 0.4, gain: 0.06 }); },
  ash() { noiseBurst({ dur: 0.35, freq: 900, gain: 0.2 }); tone(220, { dur: 0.4, gain: 0.12, slide: -120 }); },
  win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, { type: 'triangle', dur: 0.5, gain: 0.24, delay: i * 0.14 })); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, { type: 'triangle', dur: 0.6, gain: 0.22, delay: i * 0.2 })); },
  click() { tone(700, { type: 'triangle', dur: 0.05, gain: 0.1 }); },
};

// A soft ambient pad generated with WebAudio — no audio files needed.

let ctx = null;
let master = null;
let started = false;

function build() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return false;
  ctx = new AudioCtx();
  master = ctx.createGain();
  master.gain.value = 0;

  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 820;
  filter.Q.value = 0.6;

  // A2, E3, A3, C#4 — a calm major chord, slightly detuned
  const notes = [110, 164.81, 220, 277.18, 329.63];
  notes.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    osc.type = i % 2 ? "sine" : "triangle";
    osc.frequency.value = freq;
    osc.detune.value = (i - 2) * 5;
    const gain = ctx.createGain();
    gain.gain.value = 0.16 / (i + 1.4);
    // slow swell per voice
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.05 + i * 0.017;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.05 / (i + 1);
    lfo.connect(lfoGain).connect(gain.gain);
    lfo.start();
    osc.connect(gain).connect(filter);
    osc.start();
  });

  const sweep = ctx.createOscillator();
  sweep.frequency.value = 0.04;
  const sweepGain = ctx.createGain();
  sweepGain.gain.value = 380;
  sweep.connect(sweepGain).connect(filter.frequency);
  sweep.start();

  filter.connect(master).connect(ctx.destination);
  return true;
}

export async function setSound(on) {
  if (on && !started) {
    if (!build()) return false;
    started = true;
  }
  if (!ctx) return false;
  const now = ctx.currentTime;
  master.gain.cancelScheduledValues(now);
  master.gain.setValueAtTime(master.gain.value, now);
  if (on) {
    await ctx.resume();
    master.gain.linearRampToValueAtTime(0.16, now + 1.6);
  } else {
    master.gain.linearRampToValueAtTime(0, now + 0.6);
    setTimeout(() => ctx && ctx.state === "running" && master.gain.value < 0.01 && ctx.suspend(), 700);
  }
  return true;
}

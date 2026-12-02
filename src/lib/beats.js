// Tiny drum machine for the playground, synthesised with WebAudio (no audio files).
import { beat } from "./stage";

export const SONGS = [
  { id: "bounce", title: "Kathmandu Bounce", bpm: 112, style: "bounce", kick: [0, 8], snare: [4, 12], hat: "eighths", bass: [0, 3, 8, 11] },
  { id: "robot", title: "Server Room", bpm: 96, style: "robot", kick: [0, 6, 8], snare: [4, 12], hat: "sixteenths", bass: [0, 8] },
  { id: "disco", title: "Deploy Fever", bpm: 120, style: "disco", kick: [0, 4, 8, 12], snare: [4, 12], hat: "offbeats", bass: [2, 6, 10, 14] },
];

let ctx = null;
let master = null;
let timer = 0;
let nextStep = 0;
let nextTime = 0;
let song = null;

function noiseBuffer() {
  const buffer = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return buffer;
}
let noise = null;

function kick(time) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.frequency.setValueAtTime(150, time);
  osc.frequency.exponentialRampToValueAtTime(45, time + 0.14);
  gain.gain.setValueAtTime(0.9, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.32);
  osc.connect(gain).connect(master);
  osc.start(time);
  osc.stop(time + 0.34);
}

function hit(time, { freq, q, decay, level }) {
  const src = ctx.createBufferSource();
  src.buffer = noise;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = freq;
  filter.Q.value = q;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(level, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + decay);
  src.connect(filter).connect(gain).connect(master);
  src.start(time);
  src.stop(time + decay + 0.02);
}

function bass(time, step) {
  const notes = [55, 55, 65.4, 49];
  const osc = ctx.createOscillator();
  osc.type = "sawtooth";
  osc.frequency.value = notes[Math.floor(step / 4) % notes.length];
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 420;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.22, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.22);
  osc.connect(filter).connect(gain).connect(master);
  osc.start(time);
  osc.stop(time + 0.24);
}

function schedule() {
  const stepTime = 60 / song.bpm / 4; // sixteenth notes
  while (nextTime < ctx.currentTime + 0.12) {
    const s = nextStep % 16;
    if (song.kick.includes(s)) kick(nextTime);
    if (song.snare.includes(s)) hit(nextTime, { freq: 1800, q: 0.7, decay: 0.18, level: 0.45 });
    const hat =
      song.hat === "sixteenths" ? true : song.hat === "eighths" ? s % 2 === 0 : s % 4 === 2;
    if (hat) hit(nextTime, { freq: 8000, q: 1.2, decay: 0.045, level: 0.16 });
    if (song.bass.includes(s)) bass(nextTime, nextStep);
    nextStep += 1;
    nextTime += stepTime;
  }
}

export function play(id) {
  const next = SONGS.find((s) => s.id === id);
  if (!next) return;
  if (!ctx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    ctx = new AudioCtx();
    master = ctx.createGain();
    master.gain.value = 0.55;
    master.connect(ctx.destination);
    noise = noiseBuffer();
  }
  ctx.resume();
  clearInterval(timer);
  song = next;
  nextStep = 0;
  nextTime = ctx.currentTime + 0.08;
  beat.bpm = song.bpm;
  beat.start = performance.now() + 80;
  beat.playing = true;
  schedule();
  timer = setInterval(schedule, 25);
}

export function stop() {
  clearInterval(timer);
  beat.playing = false;
  song = null;
  if (ctx) ctx.suspend();
}

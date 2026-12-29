// Makes the game's sounds from scratch as small WAV files. Usage: node tools/make-sounds.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const RATE = 32000, out = fileURLToPath(new URL('../assets/sounds/', import.meta.url));
const TAU = Math.PI * 2;
const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);
/** A soft mallet note: a pure tone with quickly fading overtones. */
const mallet = (f, t, decay = 0.28) => Math.min(1, t / 0.004) * (Math.sin(TAU * f * t) * Math.exp(-t / decay) + 0.35 * Math.sin(TAU * f * 3.93 * t) * Math.exp(-t / (decay * 0.18)) + 0.12 * Math.sin(TAU * f * 2 * t) * Math.exp(-t / (decay * 0.6)));
const glide = (from, to, len, t) => { const k = Math.log(to / from) / len; return Math.sin((TAU * from * (Math.exp(k * t) - 1)) / k); };

function write(name, seconds, level, wave) {
  const n = Math.round(seconds * RATE), raw = new Float64Array(n);
  let peak = 0;
  for (let i = 0; i < n; i++) { const t = i / RATE; raw[i] = wave(t) * Math.min(1, (seconds - t) / 0.03); peak = Math.max(peak, Math.abs(raw[i])); }
  const b = Buffer.alloc(44 + n * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(RATE, 24); b.writeUInt32LE(RATE * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) b.writeInt16LE(Math.round((raw[i] / peak) * level * 32767), 44 + i * 2);
  writeFileSync(out + name + '.wav', b);
}
const notes = (list, decay) => (t) => list.reduce((sum, [at, midi, gain = 1]) => (t < at ? sum : sum + gain * mallet(hz(midi), t - at, decay)), 0);

mkdirSync(out, { recursive: true });
write('cross', 0.09, 0.28, (t) => glide(620, 340, 0.09, t) * Math.exp(-t / 0.028));
write('erase', 0.09, 0.22, (t) => glide(360, 620, 0.09, t) * Math.exp(-t / 0.028));
write('button', 0.08, 0.25, (t) => glide(900, 640, 0.08, t) * Math.exp(-t / 0.02));
// Each pet found rings one step higher, so the tune climbs towards the win.
[72, 74, 76, 79, 81, 84, 86, 88].forEach((note, i) => write(`found-${i + 1}`, 0.65, 0.55, notes([[0, note], [0.08, note + 7, 0.75], [0.16, note + 12, 0.55]], 0.2)));
// Garden pets squeak a boing and a giggle. Swiping along a row plays four rising notes.
[72, 76, 79, 84].forEach((note, i) => write(`hop-${i + 1}`, 0.42, 0.4, (t) => 0.8 * glide(hz(note) * 0.55, hz(note) * 1.1, 0.13, Math.min(t, 0.13)) * (t < 0.13 ? 1 - t / 0.16 : 0) + [0.14, 0.22, 0.3].reduce((sum, at, k) => (t < at ? sum : sum + (0.75 - k * 0.15) * Math.min(1, (t - at) / 0.006) * glide(hz(note) * 1.32, hz(note) * 1.05, 0.08, t - at) * Math.exp(-(t - at) / 0.03)), 0)));
write('miss', 0.42, 0.42, (t) => glide(300, 210, 0.42, t) * Math.exp(-t / 0.12) + (t > 0.13 ? 0.9 * glide(230, 150, 0.3, t - 0.13) * Math.exp(-(t - 0.13) / 0.11) : 0));
write('hint', 0.7, 0.36, notes([[0, 88, 0.8], [0.09, 91, 0.7], [0.18, 95, 0.6]], 0.2));
write('lost', 0.95, 0.42, notes([[0, 67], [0.2, 63], [0.42, 60]], 0.26));
write('win', 1.9, 0.62, notes([[0, 72], [0.11, 76], [0.22, 79], [0.33, 84, 1.1], [0.55, 81, 0.8], [0.66, 84, 1.1], [0.66, 88, 0.8], [0.66, 91, 0.7], [0.85, 96, 0.35], [0.95, 100, 0.25]], 0.42));

// Makes the game's sounds from scratch as small WAV files. Usage: node tools/make-sounds.mjs
import { mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const RATE = 32000, out = fileURLToPath(new URL('../assets/sounds/', import.meta.url));
const TAU = Math.PI * 2;
const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);

// The same random numbers every time, so running this again changes nothing.
let seed = 1;
const random = () => { seed = (seed * 48271) % 2147483647; return (seed / 2147483647) * 2 - 1; };

/** A value that moves through [time, value] points in smooth curves. */
const path = (...points) => (t) => {
  if (t <= points[0][0]) return points[0][1];
  for (let i = 1; i < points.length; i++) {
    const [t1, v1] = points[i], [t0, v0] = points[i - 1];
    if (t < t1) return v0 + (v1 - v0) * (0.5 - 0.5 * Math.cos((Math.PI * (t - t0)) / (t1 - t0)));
  }
  return points.at(-1)[1];
};

const silence = (seconds) => new Float64Array(Math.round(seconds * RATE));
/** Adds one sound into another at a time, so that sounds can be built in layers. */
function add(into, sound, at = 0, gain = 1) {
  const from = Math.round(at * RATE);
  for (let i = 0; i < sound.length && from + i < into.length; i++) into[from + i] += sound[i] * gain;
  return into;
}

/** A mallet on wood: a warm note with a short knock at the start. */
function wood(midi, decay = 0.22) {
  const f = hz(midi), s = silence(decay * 5);
  return s.map((_, i) => {
    const t = i / RATE;
    return Math.min(1, t / 0.002) * (Math.sin(TAU * f * t) * Math.exp(-t / decay) + 0.28 * Math.sin(TAU * f * 3.93 * t) * Math.exp(-t / (decay * 0.2)) + 0.1 * Math.sin(TAU * f * 9.2 * t) * Math.exp(-t / 0.012));
  });
}

/** A small glass bell. */
function bell(midi, decay = 0.4) {
  const f = hz(midi), s = silence(decay * 4);
  return s.map((_, i) => {
    const t = i / RATE;
    return Math.min(1, t / 0.002) * (Math.sin(TAU * f * t) * Math.exp(-t / decay) + 0.3 * Math.sin(TAU * f * 2.76 * t) * Math.exp(-t / (decay * 0.35)));
  });
}

/** A round tone that slides in pitch, for pops and hoots. */
function tone(seconds, pitch, level, overtone = 0) {
  let phase = 0;
  return silence(seconds).map((_, i) => {
    const t = i / RATE;
    phase += (TAU * pitch(t)) / RATE;
    return level(t) * (Math.sin(phase) + overtone * Math.sin(2 * phase));
  });
}

/** Noise around one pitch, for pencils, rubbers and brooms. */
function noise(seconds, centre, width, level) {
  let low = 0, band = 0;
  return silence(seconds).map((_, i) => {
    const t = i / RATE, f = 2 * Math.sin((Math.PI * centre(t)) / RATE);
    low += f * band;
    band += f * (random() - low - width * band);
    return level(t) * band;
  });
}

/**
 * An animal's voice: a pitch with every overtone, made louder around the mouth's own
 * resonances. Moving those is what turns "mee" into "ow".
 */
function voice(seconds, pitch, level, mouth, { soft = 1, rough = 0 } = {}) {
  let phase = 0;
  return silence(seconds).map((_, i) => {
    const t = i / RATE, f = pitch(t);
    phase += (TAU * f * (1 + rough * random())) / RATE;
    const at = mouth.map(([where, width, gain]) => [where(t), width, gain]);
    let sum = 0;
    for (let h = 1; h * f < 9000; h++) {
      let gain = 0.02;
      for (const [where, width, loud] of at) gain += loud / (1 + ((h * f - where) / width) ** 2);
      sum += (gain / h ** soft) * Math.sin(h * phase);
    }
    return level(t) * sum;
  });
}

/** A little room around a sound. */
function room(sound, amount = 0.22, tail = 0.35) {
  const s = add(silence(sound.length / RATE + tail), sound);
  for (const [delay, keep] of [[0.031, 0.5], [0.043, 0.46], [0.059, 0.4]]) {
    const d = Math.round(delay * RATE), echo = new Float64Array(s.length);
    for (let i = d; i < s.length; i++) echo[i] = ((sound[i - d] ?? 0) + echo[i - d]) * keep;
    add(s, echo, 0, amount);
  }
  return s;
}

/** Saves a sound. `loud` evens out how loud sounds seem, and none may reach the limit. */
function write(name, sound, loud) {
  const n = sound.length, fade = Math.round(0.012 * RATE);
  let peak = 0, loudest = 0, sum = 0;
  const span = Math.round(0.05 * RATE);
  for (let i = 0; i < n; i++) {
    sound[i] *= Math.min(1, i / 32, (n - 1 - i) / fade);
    peak = Math.max(peak, Math.abs(sound[i]));
    sum += sound[i] ** 2 - (i >= span ? sound[i - span] ** 2 : 0);
    loudest = Math.max(loudest, sum / span);
  }
  const gain = Math.min(loud / Math.sqrt(loudest), 0.85 / peak);
  const b = Buffer.alloc(44 + n * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(RATE, 24); b.writeUInt32LE(RATE * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) b.writeInt16LE(Math.round(sound[i] * gain * 32767), 44 + i * 2);
  writeFileSync(out + name + '.wav', b);
}

const tune = (seconds, play, list) => list.reduce((s, [at, midi, gain = 1, decay]) => add(s, play(midi, decay), at, gain), silence(seconds));
const still = (value) => () => value;

mkdirSync(out, { recursive: true });
for (const file of readdirSync(out)) if (file.endsWith('.wav')) rmSync(out + file);

// --- Pets ---
// "Mee-ow": the mouth opens wide in the middle and closes at the end.
write('pet-cat', voice(0.55, path([0, 560], [0.16, 760], [0.34, 700], [0.55, 470]), path([0, 0], [0.07, 0.7], [0.2, 1], [0.38, 0.8], [0.55, 0]), [
  [path([0, 380], [0.12, 500], [0.27, 1050], [0.55, 480]), 160, 1],
  [path([0, 2300], [0.12, 2400], [0.3, 1600], [0.55, 850]), 260, 0.8],
  [still(3600), 400, 0.25],
]), 0.2);
// Two small woofs.
{
  const woof = (up) => add(voice(0.15, path([0, 300 * up], [0.03, 430 * up], [0.15, 210 * up]), path([0, 0], [0.012, 1], [0.06, 0.8], [0.15, 0]), [[path([0, 450], [0.04, 850], [0.15, 480]), 200, 1], [path([0, 1000], [0.04, 1500], [0.15, 900]), 260, 0.6]], { rough: 0.35 }), noise(0.05, still(1300), 0.7, (t) => Math.exp(-t / 0.014)), 0, 0.35);
  write('pet-dog', add(add(silence(0.4), woof(1)), woof(1.1), 0.21, 0.9), 0.22);
}
// Two quick, bright yips.
{
  const yip = (up) => voice(0.12, path([0, 620 * up], [0.045, 1120 * up], [0.12, 700 * up]), path([0, 0], [0.015, 1], [0.07, 0.7], [0.12, 0]), [[path([0, 800], [0.05, 1500], [0.12, 900]), 320, 1], [still(2900), 450, 0.5]], { rough: 0.15 });
  write('pet-fox', add(add(silence(0.34), yip(1)), yip(1.14), 0.17), 0.17);
}
// A brassy honk with a rattle in it.
{
  const honk = (seconds, up) => voice(seconds, path([0, 270 * up], [0.05, 340 * up], [seconds, 290 * up]), (t) => path([0, 0], [0.025, 1], [seconds - 0.06, 0.85], [seconds, 0])(t) * (0.72 + 0.28 * Math.sin(TAU * 34 * t)), [[still(780), 190, 1], [still(1650), 240, 0.8], [still(2700), 350, 0.3]], { soft: 0.8 });
  write('pet-penguin', add(add(silence(0.46), honk(0.14, 1)), honk(0.26, 1.12), 0.18), 0.17);
}
// "Hoo, hoo-hooo", low and round.
{
  const hoo = (seconds) => tone(seconds, path([0, 350], [0.05, 410], [seconds, 365]), path([0, 0], [0.045, 1], [seconds * 0.6, 0.8], [seconds, 0]), 0.14);
  write('pet-owl', room(add(add(add(silence(0.68), hoo(0.16)), hoo(0.11), 0.24, 0.75), hoo(0.3), 0.38), 0.16, 0.12), 0.24);
}
// Three tiny peeps.
{
  const peep = (up) => tone(0.075, path([0, 2500 * up], [0.03, 3500 * up], [0.075, 2700 * up]), path([0, 0], [0.012, 1], [0.045, 0.7], [0.075, 0]), 0.12);
  write('pet-chick', add(add(add(silence(0.36), peep(1)), peep(1.05), 0.12), peep(1.1), 0.24), 0.11);
}
// Two soft squeaks, like a rubber toy.
{
  const squeak = (seconds, up) => voice(seconds, path([0, 900 * up], [seconds * 0.45, 1420 * up], [seconds, 1080 * up]), path([0, 0], [0.018, 1], [seconds * 0.6, 0.7], [seconds, 0]), [[still(1500), 500, 1], [still(3000), 500, 0.2]], { soft: 1.6 });
  write('pet-bunny', add(add(silence(0.31), squeak(0.1, 1)), squeak(0.16, 1.18), 0.13), 0.14);
}
// "Rib-bit": a croak is a voice chopped into fast pulses.
{
  const croak = (seconds, low, high) => voice(seconds, path([0, low], [seconds, high]), (t) => path([0, 0], [0.02, 1], [seconds - 0.03, 0.9], [seconds, 0])(t) * (0.5 + 0.5 * Math.sin(TAU * 52 * t)) ** 1.5, [[path([0, 480], [seconds, 900]), 150, 1], [path([0, 1200], [seconds, 1900]), 230, 0.7]], { soft: 0.7 });
  write('pet-frog', add(add(silence(0.36), croak(0.16, 150, 190)), croak(0.13, 210, 290), 0.2), 0.2);
}

// --- Marks on the board ---
// Two pencil strokes, one for each line of the cross.
{
  const stroke = (from, to) => noise(0.045, path([0, from], [0.045, to]), 0.55, path([0, 0], [0.008, 1], [0.03, 0.6], [0.045, 0]));
  write('cross', add(add(silence(0.105), stroke(2300, 3300)), stroke(3000, 2100), 0.055), 0.07);
}
// A rubber going back and forth.
write('erase', noise(0.17, (t) => 1050 + 350 * Math.sin(TAU * 12 * t), 0.7, (t) => path([0, 0], [0.02, 1], [0.12, 0.8], [0.17, 0])(t) * (0.45 + 0.55 * Math.abs(Math.sin(TAU * 9 * t)))), 0.07);

// --- Buttons ---
const pop = (from, to, seconds = 0.07) => tone(seconds, path([0, from], [seconds * 0.7, to]), (t) => Math.min(1, t / 0.003) * Math.exp(-t / (seconds * 0.35)), 0.1);
write('button', pop(420, 780), 0.13);
// The slider clicks into place like a wooden bead.
write('slide', wood(84, 0.022), 0.11);
// Opening a puzzle: a quick step up.
write('open', room(tune(0.4, wood, [[0, 67, 0.7, 0.1], [0.08, 72, 0.8, 0.1], [0.16, 79, 1, 0.14]]), 0.18, 0.2), 0.15);
// The button's pop, going back down.
write('undo', pop(760, 330, 0.11), 0.14);
// One sweep of a broom.
write('sweep', noise(0.34, path([0, 700], [0.2, 2600], [0.34, 1500]), 0.8, path([0, 0], [0.14, 1], [0.34, 0])), 0.08);
// Knocking on an empty box.
write('empty', tune(0.28, wood, [[0, 55, 1, 0.035], [0.11, 52, 0.9, 0.045]]), 0.15);

// --- Moments in a puzzle ---
// Each pet found rings one step higher, so the tune climbs towards the win.
[72, 74, 76, 79, 81, 84, 86, 88].forEach((note, i) => {
  const s = tune(0.75, wood, [[0, note, 1, 0.16], [0.075, note + 7, 0.8, 0.18]]);
  write(`found-${i + 1}`, room(add(s, bell(note + 12, 0.2), 0.15, 0.45), 0.2, 0.2), 0.17);
});
// A gentle bump and a step down: a slip, not a scolding.
write('miss', add(tune(0.5, wood, [[0, 58, 1, 0.09], [0.13, 53, 1, 0.13]]), tone(0.12, path([0, 170], [0.1, 85]), (t) => Math.min(1, t / 0.004) * Math.exp(-t / 0.035)), 0, 0.7), 0.2);
// A sprinkle of bells, like an idea arriving.
write('hint', room(tune(0.75, bell, [[0, 84, 0.6, 0.16], [0.055, 88, 0.65, 0.16], [0.11, 91, 0.7, 0.18], [0.165, 95, 0.75, 0.2], [0.22, 100, 0.8, 0.26]]), 0.3, 0.3), 0.11);
// Slow steps down that come to rest, with room to try again.
write('lost', room(tune(1.5, wood, [[0, 67, 0.9, 0.2], [0.2, 65, 0.9, 0.2], [0.4, 63, 0.9, 0.22], [0.66, 60, 1, 0.34], [0.66, 48, 0.7, 0.36]]), 0.24, 0.3), 0.19);
// A little band: melody, bass, a shaker and bells on top.
{
  const s = tune(2.2, wood, [
    [0, 72, 0.9], [0.13, 76, 0.9], [0.26, 79, 0.9], [0.39, 84, 1.1], [0.65, 81, 0.9], [0.78, 84, 1.2, 0.36], [0.78, 88, 0.8, 0.36], [0.78, 79, 0.7, 0.36],
    [0, 48, 0.8], [0.26, 55, 0.7], [0.52, 53, 0.8], [0.78, 48, 1, 0.4],
  ]);
  for (let i = 0; i < 6; i++) add(s, noise(0.05, still(6000), 0.8, (t) => Math.exp(-t / 0.013)), i * 0.13, i % 2 ? 0.3 : 0.16);
  add(s, tune(1.4, bell, [[0, 91, 0.5], [0.09, 96, 0.45], [0.18, 100, 0.4], [0.27, 103, 0.35, 0.5]]), 0.86, 0.6);
  write('win', room(s, 0.22, 0.3), 0.21);
}

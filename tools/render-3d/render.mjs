// Renders every model to assets/3d. Usage: npm install, then npm run render [pets|icons|spins|figures|garden ...]
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';
import sharp from 'sharp';

const here = path.dirname(fileURLToPath(import.meta.url));
const modules = process.env.MODULES ?? path.join(here, 'node_modules');
const out = process.env.OUT ?? path.join(here, '../../assets/3d');
const chrome = process.env.CHROME ?? { win32: 'C:/Program Files/Google/Chrome/Application/chrome.exe', darwin: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' }[process.platform] ?? 'google-chrome';
const want = process.argv.slice(2), wanted = (k) => want.length === 0 || want.includes(k);
const page0 = `<script type="importmap">{"imports":{"three":"/m/three/build/three.module.js","three/addons/":"/m/three/examples/jsm/"}}</script><script type="module" src="/stage.js"></script>`;
const server = createServer(async (req, res) => {
  const url = req.url.split('?')[0];
  if (url === '/') return res.setHeader('content-type', 'text/html').end(page0);
  try { const file = await readFile(url.startsWith('/m/') ? path.join(modules, url.slice(3)) : path.join(here, url)); res.setHeader('content-type', 'text/javascript').end(file); } catch { res.writeHead(404).end(); }
}).listen(0, '127.0.0.1');
await new Promise((r) => server.once('listening', r));
const browser = await puppeteer.launch({ executablePath: chrome, headless: true, args: ['--use-angle=default', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage();
page.on('pageerror', (e) => console.error('page:', e.message)); page.on('console', (m) => m.type() === 'error' && console.error('page:', m.text()));
await page.goto(`http://127.0.0.1:${server.address().port}/`); await page.waitForFunction('window.ready', { timeout: 20000 });
await mkdir(out, { recursive: true });
const { pets, icons, gardenPets } = await page.evaluate('window.names');
const shoot = async (job, ...args) => Buffer.from((await page.evaluate((j, a) => window.jobs[j](...a), job, args)).split(',')[1], 'base64');
const save = (buf, name, w, trim) => (trim ? sharp(buf).trim() : sharp(buf)).resize({ width: w, kernel: 'lanczos3' }).webp({ quality: 88, alphaQuality: 95 }).toFile(path.join(out, `${name}.webp`));
if (wanted('pets')) for (const p of pets) { await save(await shoot('pet', p, false, 256), `pet-${p}`, 256); await save(await shoot('pet', p, true, 256), `pet-${p}-happy`, 256); }
if (wanted('figures')) for (const p of pets) await save(await shoot('figure', p, true, 320), `figure-${p}`, 320);
if (wanted('icons')) for (const i of icons) await save(await shoot('icon', i, 192), `icon-${i}`, 192);
if (wanted('spins')) for (const p of pets) {
  const N = 16, S = 160, frames = [];
  for (let f = 0; f < N; f++) frames.push({ input: await sharp(await shoot('spin', p, f, N, S)).resize(S).png().toBuffer(), left: f * S, top: 0 });
  await sharp({ create: { width: N * S, height: S, channels: 4, background: '#0000' } }).composite(frames).webp({ quality: 82, alphaQuality: 90 }).toFile(path.join(out, `spin-${p}.webp`));
}
if (wanted('garden')) {
  // Every layer comes from the same camera, so cutting each to its own box and noting where it was puts the scene back together.
  const W = 1200, H = 840, round = (n) => Math.round(n * 1e5) / 1e5;
  const boxOf = async (...pngs) => {
    let l = Infinity, t = Infinity, r = -1, b = -1;
    for (const png of pngs) {
      const { data, info } = await sharp(png).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
      for (let y = 0; y < info.height; y++) for (let x = 0; x < info.width; x++) if (data[(y * info.width + x) * 4 + 3] > 8) { l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); b = Math.max(b, y); }
    }
    return { left: l, top: t, width: r - l + 1, height: b - t + 1 };
  };
  const base = await shoot('garden', {}, W, H), layers = [];
  for (const name of gardenPets) layers.push({ name, calm: await shoot('garden', { pet: name }, W, H), happy: await shoot('garden', { pet: name, happy: true }, W, H) });
  const all = await boxOf(base, ...layers.map((l) => l.calm)), scale = W / all.width;
  const cut = (png, box, name) => sharp(png).extract(box).resize({ width: Math.round(box.width * scale), kernel: 'lanczos3' }).webp({ quality: 88, alphaQuality: 95 }).toFile(path.join(out, `${name}.webp`));
  await cut(base, all, 'garden');
  const spots = [];
  for (const { name, calm, happy } of layers) {
    const box = await boxOf(calm, happy);
    await cut(calm, box, `garden-${name}`); await cut(happy, box, `garden-${name}-happy`);
    spots.push({ name, left: round((box.left - all.left) / all.width), top: round((box.top - all.top) / all.height), width: round(box.width / all.width), height: round(box.height / all.height) });
  }
  await writeFile(path.join(out, 'garden.json'), JSON.stringify({ aspect: round(all.width / all.height), pets: spots }, null, 2) + '\n');
}
if (wanted('app')) {
  const target = (f) => path.join(process.env.IMAGES ?? path.join(here, '../../assets/images'), f);
  const solid = await shoot('app', {}, 1024), small = (b) => sharp(b).resize(1024, 1024);
  await small(solid).flatten({ background: '#ffffff' }).removeAlpha().png().toFile(target('icon.png'));
  await small(solid).flatten({ background: '#ffffff' }).removeAlpha().modulate({ brightness: 0.62 }).png().toFile(target('icon-dark-back.png'));
  const fox = await small(await shoot('app', { beds: false }, 1024)).png().toBuffer();
  await sharp(target('icon-dark-back.png')).composite([{ input: fox }]).removeAlpha().png().toFile(target('icon-dark.png'));
  await sharp({ create: { width: 1024, height: 1024, channels: 3, background: '#1C1C1E' } }).composite([{ input: await sharp(fox).grayscale().png().toBuffer() }]).removeAlpha().png().toFile(target('icon-tinted.png'));
  // Android crops to about the middle two thirds, so its layers are drawn smaller.
  await small(await shoot('app', { beds: false, zoom: 0.7 }, 1024)).png().toFile(target('android-icon-foreground.png'));
  await small(await shoot('app', { fox: false, zoom: 0.7 }, 1024)).flatten({ background: '#ffffff' }).removeAlpha().png().toFile(target('android-icon-background.png'));
  await small(await shoot('pet', 'fox', false, 1024)).png().toFile(target('splash-icon.png'));
  await sharp(await shoot('pet', 'fox', false, 512)).resize(192).png().toFile(target('favicon.png'));
  const { rm } = await import('node:fs/promises'); await rm(target('icon-dark-back.png'));
}
await browser.close(); server.close();

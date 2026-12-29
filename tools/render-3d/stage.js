// Runs in the browser: lights a model and hands back a transparent picture.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ICONS } from './icons.js';
import { ball, both, group, mesh, roundRect, slab } from './kit.js';
import { NAMES, figure, head } from './pets.js';

const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 0.94;
const room = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;

function snap(model, w, h, { half = 1.3, pitch = 0.12, yaw = 0, reach = 4, look = [0, 0, 0] } = {}) {
  const scene = new THREE.Scene(); scene.environment = room; scene.environmentIntensity = 0.42; scene.add(model);
  scene.add(new THREE.HemisphereLight('#ffffff', '#cdd6ff', 0.62));
  const key = new THREE.DirectionalLight('#fff4e4', 2.3); key.position.set(-3.2 * reach / 4, 5.5 * reach / 4, 5 * reach / 4).add(new THREE.Vector3(...look)); key.target.position.set(...look);
  key.castShadow = true; key.shadow.mapSize.set(4096, 4096); key.shadow.radius = 5; key.shadow.bias = -0.0004; key.shadow.normalBias = 0.03;
  Object.assign(key.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 0.1, far: reach * 6 }); scene.add(key, key.target);
  const rim = new THREE.DirectionalLight('#cfe0ff', 0.9); rim.position.set(4, 3, -4); scene.add(rim);
  const fov = 22, dist = half / Math.tan((fov / 2) * Math.PI / 180), cam = new THREE.PerspectiveCamera(fov, w / h, 0.1, 200);
  cam.position.set(look[0] + dist * Math.sin(yaw) * Math.cos(pitch), look[1] + dist * Math.sin(pitch), look[2] + dist * Math.cos(yaw) * Math.cos(pitch)); cam.lookAt(...look);
  renderer.setSize(w * 2, h * 2, false); renderer.render(scene, cam);
  return renderer.domElement.toDataURL('image/png');
}
/** Centres a head in its picture and makes every pet fill the same square. */
function centred(name, happy) {
  const h = head(name, happy), box = new THREE.Box3().setFromObject(h), size = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3());
  h.position.set(0, -c.y, 0);
  const g = group(h); g.scale.setScalar(2.3 / Math.max(size.x, size.y)); return g;
}
const GARDENS = { cat: '#F79A86', penguin: '#FFD45C', dog: '#7CC0F5', chick: '#BFA2F2', bunny: '#9AD36A', frog: '#FBB0D2', owl: '#E3CDA4', fox: '#55C4B8' };
function flower(color, x, z, k = 1) { return group(mesh(roundPetals(), color, [x, 0.12 * k, z], [-1.2, 0, 0], 0.16 * k), ball('#FFD23A', [x, 0.16 * k, z + 0.02], 0.055 * k)); }
function roundPetals() { const s = new THREE.Shape(); for (let i = 0; i <= 100; i++) { const a = (i / 100) * Math.PI * 2, r = 0.72 + 0.28 * Math.cos(5 * a); (i ? s.lineTo : s.moveTo).call(s, r * Math.cos(a), r * Math.sin(a)); } return new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 4 }); }
const GARDEN_PETS = ['bunny', 'fox', 'penguin', 'owl', 'dog', 'chick', 'frog', 'cat'];
/** Leaves a model out of the picture but keeps the shadow it casts. */
function ghost(model) { model.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); o.material.colorWrite = false; o.material.depthWrite = false; } }); return model; }
/** The home scene in layers: the empty beds with every pet's shadow, or one pet alone in its place. */
function garden({ pet, happy = false }) {
  const g = new THREE.Group(), T = 2.9, STEP = 1.35;
  if (!pet) g.add(slab(roundRect(4 * T + 0.5, 2 * T + 0.5, 0.8), 0.5, 0.18, '#FFFFFF', [0, -0.62, 0], [-Math.PI / 2, 0, 0]));
  if (!pet) g.add(slab(roundRect(4 * T + 0.5, T + 0.2, 0.8), STEP, 0.18, '#FFFFFF', [0, STEP / 2 - 0.56, -T / 2], [-Math.PI / 2, 0, 0]));
  GARDEN_PETS.forEach((name, i) => {
    const x = ((i % 4) - 1.5) * T, z = (Math.floor(i / 4) - 0.5) * T, y = i < 4 ? STEP : 0;
    if (!pet || pet === name) {
      const f = figure(name, happy); f.position.set(x, y, z - 0.1); f.rotation.y = [0.2, -0.1, 0.12, -0.22, 0.25, -0.12, 0.1, -0.25][i]; f.scale.setScalar(0.84); g.add(pet ? f : ghost(f));
    }
    if (pet) return;
    g.add(slab(roundRect(T - 0.36, T - 0.36, 0.5), 0.34, 0.13, GARDENS[name], [x, y - 0.3, z], [-Math.PI / 2, 0, 0]));
    const beds = group(flower(['#ffffff', '#FF8FB8', '#ffffff', '#FFE27A'][i % 4], x + (i % 2 ? -0.98 : 0.98), z + 0.95), flower(['#FFE27A', '#ffffff'][i % 2], x + (i % 2 ? 1 : -1), z + 0.55, 0.75)); beds.position.y = y; g.add(beds);
  });
  return g;
}
/** App icon: the fox in front of four garden beds. Layers can be drawn alone for Android. */
function appIcon({ fox = true, beds = true, zoom = 1 }) {
  const g = new THREE.Group(), P = 1.28, map = ['YYYYYPPP', 'YYYYYPPP', 'YYTTTTPP', 'YYTTTTTT', 'BBTTTTTT', 'BBTTTTTT', 'BBBBTTTT', 'BBBBTTTT'], color = { Y: '#FFD45C', P: '#FBA9CE', B: '#7CC0F5', T: '#3FBDB0' };
  if (beds) {
    g.add(mesh(new THREE.PlaneGeometry(40, 40), '#FFFFFF', [0, 0, -1.35]));
    map.forEach((row, r) => [...row].forEach((c, k) => {
      const at = (y, x) => map[y]?.[x], x = (k - 3.5) * P * 0.62, y = (3.5 - r) * P * 0.62, s = P * 0.62;
      const right = at(r, k + 1) === c, down = at(r + 1, k) === c, all = right && down && at(r + 1, k + 1) === c;
      for (const [w, h, dx, dy, on] of [[0.74, 0.74, 0, 0, true], [1.2, 0.74, 0.5, 0, right], [0.74, 1.2, 0, -0.5, down], [1.2, 1.2, 0.5, -0.5, all]]) if (on) g.add(slab(roundRect(s * w, s * h, s * 0.2), 0.3, 0.09, color[c], [x + dx * s, y + dy * s, -1.15]));
    }));
  }
  if (fox) { const f = centred('fox', false); f.position.y = -0.05; f.scale.multiplyScalar(1.42); g.add(f); }
  g.scale.setScalar(zoom); return g;
}
window.jobs = {
  app: (options, size) => snap(appIcon(options), size, size, { half: 1.95, pitch: 0, reach: 6 }),
  pet: (name, happy, size) => snap(centred(name, happy), size, size, { half: 1.32 }),
  spin: (name, frame, frames, size) => { const g = group(centred(name, false)); g.rotation.y = (frame / frames) * Math.PI * 2; return snap(g, size, size, { half: 1.32 }); },
  figure: (name, happy, size) => { const f = figure(name, happy); f.position.y = -1.55; const g = group(f); g.rotation.y = -0.25; return snap(g, size, size, { half: 1.95, pitch: 0.1 }); },
  icon: (name, size) => { const g = group(ICONS[name]()); g.rotation.set(0.05, -0.32, 0); return snap(g, size, size, { half: 1.28, pitch: 0.1 }); },
  garden: (options, w, h) => snap(garden(options), w, h, { half: 4.95, pitch: 0.36, yaw: 0, reach: 9, look: [0, 1.5, 0] }),
};
window.names = { pets: NAMES, icons: Object.keys(ICONS), gardenPets: GARDEN_PETS };
window.ready = true;

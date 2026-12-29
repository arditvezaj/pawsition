// Small modelling helpers shared by the pets, the icons and the garden scene.
import * as THREE from 'three';

export const INK = '#26302C';
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export { smooth };

export function skin(color, { rough = 0.5, coat = 0.35, vertex = false } = {}) {
  return new THREE.MeshPhysicalMaterial({
    color: vertex ? '#ffffff' : color, vertexColors: vertex, roughness: rough,
    clearcoat: coat, clearcoatRoughness: 0.35, sheen: 0.25, sheenRoughness: 0.6, sheenColor: new THREE.Color('#ffffff'),
  });
}
export function mesh(geometry, material, pos = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1]) {
  const m = new THREE.Mesh(geometry, typeof material === 'string' ? skin(material) : material);
  m.position.set(...pos); m.rotation.set(...rot);
  if (typeof scale === 'number') m.scale.setScalar(scale); else m.scale.set(...scale);
  m.castShadow = m.receiveShadow = true;
  return m;
}
export const ball = (color, pos, scale, rot) => mesh(new THREE.SphereGeometry(1, 64, 48), color, pos, rot, scale);
export const gloss = (color) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05 });

/** A ball with colours painted on: paint(x, y, z) gets a point on the unit ball and returns [[colour, amount], …] over the base. */
export function painted(base, size, paint, pos = [0, 0, 0], bend) {
  const g = new THREE.SphereGeometry(1, 320, 240);
  const p = g.attributes.position, colors = new Float32Array(p.count * 3), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
    c.set(base);
    for (const [col, amount] of paint(x, y, z)) c.lerp(new THREE.Color(col), Math.min(1, Math.max(0, amount)));
    colors.set([c.r, c.g, c.b], i * 3);
    if (bend) { const [a, b, d] = bend(x, y, z); p.setXYZ(i, a, b, d); }
  }
  g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  g.scale(...size); g.computeVertexNormals();
  return mesh(g, skin(base, { vertex: true }), pos);
}
/** Depth of the head's surface at x, y. */
export const front = ([a, b, d], x, y) => d * Math.sqrt(Math.max(0, 1 - (x / a) ** 2 - (y / b) ** 2));
export function tube(points, r, color) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  const g = new THREE.Group();
  const m = typeof color === 'string' ? skin(color, { rough: 0.4 }) : color;
  g.add(mesh(new THREE.TubeGeometry(curve, 40, r, 14), m));
  for (const p of [points[0], points.at(-1)]) g.add(mesh(new THREE.SphereGeometry(r, 16, 12), m, p));
  return g;
}
/** Soft pointed ear or beak: a cone with a round tip, flattened front to back. */
export function horn(color, h, w, d, pos, rot) {
  const pts = [];
  for (let i = 0; i <= 40; i++) { const t = i / 40; pts.push(new THREE.Vector2(Math.max(0.0001, w * Math.pow(1 - t, 0.72) * (1 - 0.12 * t)), h * t)); }
  return mesh(new THREE.LatheGeometry(pts, 48), typeof color === 'string' ? skin(color) : color, pos, rot, [1, 1, d / w]);
}
export function slab(shape, depth, bevel, color, pos, rot, scale) {
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 10, curveSegments: 40 });
  g.translate(0, 0, -depth / 2);
  return mesh(g, color, pos, rot, scale);
}
export function roundRect(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0);
  s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2);
  s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI);
  s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
  return s;
}
export const group = (...items) => { const g = new THREE.Group(); g.add(...items.flat().filter(Boolean)); return g; };
export const both = (f) => [f(-1), f(1)];

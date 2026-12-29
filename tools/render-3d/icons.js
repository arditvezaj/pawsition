// Chunky toy versions of the button icons, in the same material as the pets.
import * as THREE from 'three';
import { ball, both, gloss, group, horn, mesh, roundRect, skin, slab, tube } from './kit.js';

const PI = Math.PI;
function bentArrow(color, from, to, r = 0.68, thick = 0.2) {
  // An arc from one angle to another, with the arrow head at its end.
  const g = group(mesh(new THREE.TorusGeometry(r, thick, 28, 90, to - from), color, [0, 0, 0], [0, 0, from]));
  g.add(ball(color, [r * Math.cos(from), r * Math.sin(from), 0], thick));
  const tip = mesh(new THREE.ConeGeometry(thick * 2.3, thick * 3.3, 48), color, [r * Math.cos(to), r * Math.sin(to), 0], [0, 0, to]);
  const t = thick * 1.1; tip.position.x += -Math.sin(to) * t; tip.position.y += Math.cos(to) * t;
  g.add(tip); return g;
}
const poly = (pts) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); return s; };
function heartShape() {
  const s = new THREE.Shape(); s.moveTo(0, -0.78);
  s.bezierCurveTo(-0.5, -0.42, -0.92, -0.05, -0.92, 0.32); s.bezierCurveTo(-0.92, 0.68, -0.62, 0.8, -0.42, 0.8); s.bezierCurveTo(-0.22, 0.8, -0.06, 0.68, 0, 0.5);
  s.bezierCurveTo(0.06, 0.68, 0.22, 0.8, 0.42, 0.8); s.bezierCurveTo(0.62, 0.8, 0.92, 0.68, 0.92, 0.32); s.bezierCurveTo(0.92, -0.05, 0.5, -0.42, 0, -0.78);
  return s;
}
function flameShape() {
  const s = new THREE.Shape(); s.moveTo(0, -0.9);
  s.bezierCurveTo(-0.5, -0.9, -0.78, -0.58, -0.74, -0.16); s.bezierCurveTo(-0.71, 0.12, -0.52, 0.26, -0.44, 0.46); s.bezierCurveTo(-0.34, 0.34, -0.3, 0.24, -0.27, 0.12);
  s.bezierCurveTo(-0.12, 0.4, -0.1, 0.76, 0.1, 1); s.bezierCurveTo(0.2, 0.62, 0.74, 0.34, 0.74, -0.2); s.bezierCurveTo(0.74, -0.62, 0.44, -0.9, 0, -0.9);
  return s;
}
const starShape = (R = 0.95, r = 0.5) => poly(Array.from({ length: 10 }, (_, i) => { const a = PI / 2 + (i * PI) / 5, q = i % 2 ? r : R; return [q * Math.cos(a), q * Math.sin(a)]; }));
const heart = (color) => slab(heartShape(), 0.28, 0.2, color, [0, 0, 0], [0, 0, 0], 0.88);
const speaker = (x) => [
  slab(roundRect(0.34, 0.52, 0.08), 0.34, 0.08, '#5B7BE8', [-0.66 + x, 0, 0]),
  mesh(new THREE.CylinderGeometry(0.2, 0.66, 0.6, 48), '#6F90FF', [-0.2 + x, 0, 0], [0, 0, PI / 2], [1, 1, 0.62]),
];

export const ICONS = {
  hint: () => group(
    mesh(new THREE.SphereGeometry(0.72, 64, 48), new THREE.MeshPhysicalMaterial({ color: '#FFD23A', emissive: '#FFB300', emissiveIntensity: 0.28, roughness: 0.18, clearcoat: 1 }), [0, 0.28, 0]),
    mesh(new THREE.CylinderGeometry(0.52, 0.34, 0.36, 48), new THREE.MeshPhysicalMaterial({ color: '#FFCB2E', emissive: '#FFB300', emissiveIntensity: 0.22, roughness: 0.2, clearcoat: 1 }), [0, -0.36, 0]),
    [-0.56, -0.7].map((y) => mesh(new THREE.TorusGeometry(0.27, 0.09, 20, 48), '#8C9AB8', [0, y, 0], [PI / 2, 0, 0])),
    ball('#6E7C9C', [0, -0.82, 0], [0.18, 0.11, 0.18]),
  ),
  undo: () => { const g = bentArrow('#4F9DF7', -0.5 * PI, 0.86 * PI, 0.6, 0.19); g.position.set(0.06, -0.05, 0); return g; },
  restart: () => { const g = bentArrow('#38BE8B', 0.05 * PI, 1.72 * PI, 0.64, 0.19); g.scale.x = -1; g.traverse((m) => m.isMesh && (m.material.side = THREE.DoubleSide)); return g; },
  clear: () => { const g = group(slab(roundRect(1.15, 0.72, 0.14), 0.42, 0.1, '#FF7FA4', [0.33, 0, 0]), slab(roundRect(0.55, 0.72, 0.14), 0.42, 0.1, '#FFFFFF', [-0.62, 0, 0]), slab(roundRect(0.52, 0.76, 0.05), 0.46, 0.1, '#6C8BF5', [0.0, 0, 0])); g.rotation.z = 0.62; g.scale.setScalar(0.9); return g; },
  next: () => slab(poly([[-0.72, -0.24], [0.02, -0.24], [0.02, -0.66], [0.78, 0], [0.02, 0.66], [0.02, 0.24], [-0.72, 0.24]]), 0.3, 0.13, '#38BE8B'),
  done: () => slab(poly([[-0.8, 0.02], [-0.52, 0.3], [-0.2, -0.02], [0.52, 0.66], [0.8, 0.38], [-0.2, -0.6]]), 0.28, 0.12, '#38BE8B'),
  wand: () => { const g = group(tube([[0.72, -0.78, 0], [-0.1, 0.06, 0]], 0.115, '#7A5BE0'), slab(starShape(0.56, 0.3), 0.18, 0.09, '#FFCB2E', [-0.3, 0.3, 0.05], [0, 0, 0.2]), slab(starShape(0.2, 0.1), 0.08, 0.04, '#FF8FB8', [0.52, 0.5, 0], [0, 0, 0.3]), slab(starShape(0.15, 0.08), 0.06, 0.03, '#6FC8FF', [-0.72, -0.42, 0])); return g; },
  home: () => group(slab(roundRect(1.05, 0.86, 0.08), 0.6, 0.08, '#FFF3DC', [0, -0.34, 0]), slab(poly([[-0.86, 0], [0, 0.74], [0.86, 0]]), 0.72, 0.13, '#FF7A6B', [0, 0.12, 0]), slab(roundRect(0.28, 0.46, 0.13), 0.1, 0.03, '#8A5A3C', [0, -0.5, 0.4])),
  soundOn: () => group(speaker(0), [0.34, 0.62].map((r, i) => mesh(new THREE.TorusGeometry(r, 0.09, 20, 48, 1.7), i ? '#FFCB2E' : '#FFB01F', [0.2, 0, 0], [0, 0, -0.85]))),
  soundOff: () => { const g = group(speaker(0.04), slab(roundRect(0.7, 0.17, 0.08), 0.12, 0.05, '#FF6B6B', [0.55, 0, 0], [0, 0, PI / 4]), slab(roundRect(0.7, 0.17, 0.08), 0.12, 0.05, '#FF6B6B', [0.55, 0, 0.01], [0, 0, -PI / 4])); return g; },
  heart: () => heart(gloss('#FF4D67')),
  heartLost: () => heart(skin('#C6CEDA', { rough: 0.7, coat: 0 })),
  gift: () => group(slab(roundRect(1.2, 0.92, 0.1), 1, 0.08, '#9B7BFF', [0, -0.3, 0]), slab(roundRect(1.4, 0.34, 0.1), 1.2, 0.08, '#B198FF', [0, 0.3, 0]), slab(roundRect(0.24, 1.36, 0.02), 1.26, 0.04, '#FFD23A', [0, -0.12, 0.02]), both((s) => mesh(new THREE.TorusGeometry(0.22, 0.09, 20, 40), '#FFD23A', [s * 0.24, 0.7, 0], [0, 0.3 * s, 0], [1.15, 0.85, 1])), ball('#FFC21F', [0, 0.62, 0], 0.14)),
  calendar: () => group(slab(roundRect(1.36, 1.3, 0.2), 0.24, 0.08, '#FFFFFF', [0, -0.08, 0]), slab(roundRect(1.36, 0.42, 0.18), 0.3, 0.08, '#FF6B6B', [0, 0.42, 0.02]), both((s) => mesh(new THREE.CapsuleGeometry(0.08, 0.26, 12, 24), '#5D6B86', [s * 0.36, 0.72, 0.1])), pawParts('#FFB01F', 0.4, [0, -0.3, 0.24])),
  flame: () => group(slab(flameShape(), 0.26, 0.17, gloss('#FF6A2A'), [0, 0.02, 0], [0, 0, 0], 0.86), slab(flameShape(), 0.12, 0.12, gloss('#FFC62E'), [0.03, -0.36, 0.28], [0, 0, 0], 0.44)),
  paw: () => pawParts('#FF9A4D', 1, [0, 0, 0]),
  star: () => slab(starShape(0.86, 0.46), 0.26, 0.17, gloss('#FFC629')),
};
function pawParts(color, k, pos) {
  const g = group(ball(color, [0, -0.3, 0], [0.56, 0.46, 0.3]), [[-0.62, 0.12, 0.3], [-0.24, 0.52, 0.1], [0.24, 0.52, -0.1], [0.62, 0.12, -0.3]].map(([x, y, r]) => { const b = ball(color, [x, y, 0], [0.2, 0.28, 0.2]); b.rotation.z = r; return b; }));
  g.scale.setScalar(k); g.position.set(...pos); return g;
}

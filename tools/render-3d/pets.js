// The eight pets, as chubby toys. Heads are about 2 units wide, centred on 0, facing +z.
import * as THREE from 'three';
import { INK, ball, both, front, gloss, group, horn, mesh, painted, smooth, tube } from './kit.js';

function eyes(size, { x = 0.4, y = 0.04, r = 0.15, happy, z = 0 }) {
  return both((s) => {
    const depth = front(size, x, y) + z;
    if (happy) return tube([[-0.13, -0.05, 0], [-0.07, 0.05, 0.02], [0, 0.085, 0.025], [0.07, 0.05, 0.02], [0.13, -0.05, 0]].map(([a, b, c]) => [s * x + a * r / 0.13, y + b * r / 0.13, depth + c + 0.02]), 0.042, INK);
    const g = group(
      mesh(new THREE.SphereGeometry(1, 40, 32), gloss('#1d2421'), [0, 0, 0], [0, 0, 0], [r, r * 1.14, r * 0.62]),
      mesh(new THREE.SphereGeometry(1, 20, 16), new THREE.MeshBasicMaterial({ color: '#fff' }), [r * 0.32, r * 0.46, r * 0.5], [0, 0, 0], r * 0.3),
      mesh(new THREE.SphereGeometry(1, 20, 16), new THREE.MeshBasicMaterial({ color: '#fff' }), [-r * 0.34, -r * 0.4, r * 0.52], [0, 0, 0], r * 0.14),
    );
    g.position.set(s * x, y, depth - r * 0.12); g.rotation.y = s * 0.3; return g;
  });
}
const smile = (y, z, w = 0.15) => [
  tube([[-w, y, z - 0.03], [-w * 0.55, y - 0.075, z], [0, y, z + 0.01]], 0.027, INK),
  tube([[w, y, z - 0.03], [w * 0.55, y - 0.075, z], [0, y, z + 0.01]], 0.027, INK),
];
const spot = (x, y, cx, cy, rx, ry, soft = 0.12) => 1 - smooth(1 - soft, 1 + soft, Math.hypot((x - cx) / rx, (y - cy) / ry));
const blush = (x, y, z, cx, cy, r = 0.17) => (z > 0 ? 0.75 * (spot(x, y, cx, cy, r, r * 0.75, 0.35) + spot(x, y, -cx, cy, r, r * 0.75, 0.35)) : 0);
const ear = (s, outer, inner, { h = 0.72, w = 0.4, x = 0.6, y = 0.5, tilt = 0.32 }) => group(
  horn(outer, h, w, 0.2, [s * x, y, 0], [0, 0, -s * tilt]),
  horn(inner, h * 0.68, w * 0.6, 0.12, [s * x, y + h * 0.07, 0.12], [-0.02, 0, -s * tilt]),
);

const HEADS = {
  cat(happy) {
    const S = [1.08, 0.9, 0.9];
    return group(
      painted('#8290A6', S, (x, y, z) => [
        ['#66718a', z > -0.2 ? Math.max(spot(x, y, 0, 0.86, 0.075, 0.36), spot(x, y, 0.23, 0.86, 0.065, 0.25), spot(x, y, -0.23, 0.86, 0.065, 0.25)) : 0],
        ['#66718a', z < 0.62 ? Math.max(spot(Math.abs(x), y, 0.95, -0.02, 0.2, 0.055), spot(Math.abs(x), y, 0.93, -0.24, 0.2, 0.055)) : 0],
        ['#F5A3A0', blush(x, y, z, 0.6, -0.2, 0.15)],
      ]),
      both((s) => ear(s, '#8290A5', '#F6B2B4', { h: 0.72, w: 0.4, x: 0.6, y: 0.48, tilt: 0.3 })),
      both((s) => ball('#FBFBFC', [s * 0.14, -0.3, 0.8], [0.2, 0.16, 0.16])),
      ball('#F08C93', [0, -0.19, 0.95], [0.085, 0.06, 0.06]),
      eyes(S, { x: 0.42, y: 0.03, r: 0.16, happy }),
      both((s) => [-0.24, -0.34].map((y, i) => tube([[s * 0.34, y, 0.84], [s * 0.62, y + 0.02 - i * 0.05, 0.82], [s * 0.9, y + 0.05 - i * 0.12, 0.7]], 0.012, '#ffffff'))).flat(),
    );
  },
  penguin(happy) {
    const S = [1, 0.96, 0.92];
    return group(
      painted('#33507F', S, (x, y, z) => [
        ['#FFFFFF', z > 0 ? Math.max(spot(x, y, 0.36, 0.06, 0.4, 0.42, 0.05), spot(x, y, -0.36, 0.06, 0.4, 0.42, 0.05), spot(x, y, 0, -0.42, 0.66, 0.5, 0.05)) : 0],
        ['#FFA9A0', blush(x, y, z, 0.54, -0.24, 0.16)],
      ]),
      horn('#33507F', 0.3, 0.1, 0.09, [0, 0.9, 0], [0, 0, -0.35]), horn('#33507F', 0.22, 0.09, 0.08, [-0.06, 0.9, 0], [0, 0, 0.35]),
      ball('#FF9A2E', [0, -0.17, 0.92], [0.2, 0.1, 0.2]), ball('#EE7F1C', [0, -0.24, 0.88], [0.15, 0.06, 0.15]),
      eyes(S, { x: 0.35, y: 0.08, r: 0.145, happy }),
    );
  },
  dog(happy) {
    const S = [0.98, 0.94, 0.9];
    return group(
      painted('#FFF9F0', S, (x, y, z) => [['#C98444', z > -0.3 ? spot(x, y, 0.5, 0.34, 0.44, 0.5, 0.05) : 0], ['#FFB3A6', blush(x, y, z, 0.62, -0.26, 0.15)]]),
      both((s) => { const e = ball('#96592C', [s * 0.98, 0.12, 0.05], [0.2, 0.56, 0.3]); e.rotation.z = s * 0.26; return e; }),
      ball('#FFFDF8', [0, -0.3, 0.76], [0.36, 0.26, 0.27]),
      ball(gloss('#2a2422'), [0, -0.15, 1], [0.13, 0.095, 0.08]),
      eyes(S, { x: 0.39, y: 0.09, r: 0.15, happy }),
      smile(-0.33, 1.02, 0.14),
      ball('#F5808C', [0, -0.46, 0.95], [0.085, happy ? 0.13 : 0.085, 0.05]),
    );
  },
  chick(happy) {
    const S = [0.98, 0.95, 0.92];
    return group(
      painted('#FFCE2B', S, (x, y, z) => [['#FF9F6B', blush(x, y, z, 0.6, -0.16, 0.17)], ['#FFE680', z > 0 ? 0.7 * spot(x, y, 0, -0.7, 0.6, 0.4, 0.5) : 0]]),
      [[-0.1, 0.5], [0.04, 0], [0.15, -0.55]].map(([x, r], i) => horn('#FFC21F', i === 1 ? 0.36 : 0.26, 0.095, 0.085, [x, 0.87, 0], [0, 0, r])),
      horn('#FF8A2A', 0.34, 0.2, 0.15, [0, -0.11, 0.86], [Math.PI / 2, 0, 0]),
      eyes(S, { x: 0.41, y: 0.06, r: 0.155, happy }),
    );
  },
  bunny(happy) {
    const S = [1, 0.84, 0.86];
    const head = group(
      painted('#FFFFFF', S, (x, y, z) => [['#FFA7B6', blush(x, y, z, 0.6, -0.2, 0.18)]]),
      both((s) => { const e = group(ball('#FFFFFF', [0, 0.55, 0], [0.24, 0.66, 0.15]), ball('#FFB2C2', [0, 0.54, 0.085], [0.13, 0.48, 0.09])); e.position.set(s * 0.36, 0.55, -0.05); e.rotation.z = -s * 0.16; return e; }),
      both((s) => ball('#FFFFFF', [s * 0.13, -0.29, 0.78], [0.18, 0.14, 0.13])),
      ball('#F77F98', [0, -0.19, 0.9], [0.09, 0.062, 0.06]),
      mesh(new THREE.BoxGeometry(0.15, 0.13, 0.05, 4, 4, 2), '#ffffff', [0, -0.42, 0.8]),
      eyes(S, { x: 0.41, y: 0.03, r: 0.155, happy }),
    );
    head.userData.shift = -0.32; return head;
  },
  frog(happy) {
    const S = [1.12, 0.8, 0.88];
    const head = group(
      painted('#4FB54A', S, (x, y, z) => [['#BFE88F', z > 0 ? spot(x, y, 0, -0.9, 0.8, 0.52, 0.2) : 0], ['#FF9FA0', blush(x, y, z, 0.68, -0.08, 0.15)]]),
      both((s) => ball('#4FB54A', [s * 0.52, 0.66, 0.2], [0.36, 0.36, 0.34])),
      happy ? null : both((s) => ball('#FFFFFF', [s * 0.52, 0.69, 0.34], [0.27, 0.27, 0.25])),
      both((s) => happy
        ? tube([[-0.17, -0.05], [-0.09, 0.06], [0, 0.1], [0.09, 0.06], [0.17, -0.05]].map(([a, b]) => [s * 0.52 + a, 0.68 + b, 0.55 - Math.abs(a) * 0.25]), 0.042, INK)
        : group(ball(gloss('#1d2421'), [s * 0.5, 0.69, 0.54], [0.15, 0.17, 0.08]), mesh(new THREE.SphereGeometry(0.05, 16, 12), new THREE.MeshBasicMaterial({ color: '#fff' }), [s * 0.5 + 0.05, 0.77, 0.61]))),
      tube([[-0.5, 0.02], [-0.28, -0.17], [0, -0.235], [0.28, -0.17], [0.5, 0.02]].map(([x, y]) => [x, y, front(S, x, y) + 0.015]), 0.034, '#26502C'),
      both((s) => ball('#3c8a3b', [s * 0.09, 0.15, 0.87], [0.022, 0.03, 0.02])),
    );
    head.userData.shift = -0.12; return head;
  },
  owl(happy) {
    const S = [1.04, 0.95, 0.88];
    return group(
      painted('#8A63AC', S, (x, y, z) => [['#A987C6', z > 0 ? 0.9 * spot(x, y, 0, -0.95, 0.75, 0.5, 0.25) : 0]]),
      both((s) => horn('#6F4B90', 0.62, 0.32, 0.2, [s * 0.62, 0.55, 0.02], [0, 0, -s * 0.5])),
      both((s) => { const e = ball('#FFF4DC', [s * 0.38, 0.06, 0.68], [0.42, 0.42, 0.2]); e.rotation.y = s * 0.32; return e; }),
      eyes([1.04, 0.95, 0.88], { x: 0.36, y: 0.06, r: happy ? 0.19 : 0.215, happy, z: 0.1 }),
      horn('#FFAA33', 0.32, 0.14, 0.12, [0, -0.02, 0.86], [2.35, 0, 0]),
    );
  },
  fox(happy) {
    const S = [1.08, 0.88, 0.9];
    const cheek = (x, y) => smooth(-0.03, 0.03, -0.02 - y + 0.42 * Math.pow(Math.min(1, Math.abs(Math.abs(x) - 0.62) / 0.62), 1.8) * -1 + 0.12);
    return group(
      painted('#F2742B', S, (x, y, z) => [['#FFF8EF', z > -0.25 ? cheek(x, y) : 0], ['#FFB09A', blush(x, y, z, 0.66, -0.18, 0.14)]]),
      both((s) => ear(s, '#E56B28', '#5B2D1C', { h: 0.86, w: 0.44, x: 0.62, y: 0.42, tilt: 0.24 })),
      ball('#FFF8EF', [0, -0.3, 0.8], [0.27, 0.2, 0.27]),
      ball(gloss('#2a2422'), [0, -0.19, 1.05], [0.105, 0.08, 0.075]),
      eyes(S, { x: 0.42, y: 0.08, r: 0.15, happy }),
      smile(-0.34, 1.04, 0.12),
    );
  },
};

const BODY = {
  cat: ['#8290A6', '#FBFBFC'], penguin: ['#33507F', '#FFFFFF'], dog: ['#FFF9F0', '#FFFFFF'], chick: ['#FFCE2B', '#FFE98A'],
  bunny: ['#FFFFFF', '#FFE7EC'], frog: ['#4FB54A', '#BFE88F'], owl: ['#8A63AC', '#F3E3FF'], fox: ['#F2742B', '#FFF8EF'],
};
export const NAMES = Object.keys(HEADS);

export function head(name, happy = false) { return HEADS[name](happy); }

/** The whole toy, standing on y = 0. */
export function figure(name, happy = false) {
  const [main, belly] = BODY[name], bird = name === 'penguin' || name === 'chick' || name === 'owl';
  const h = head(name, happy); h.position.y = 1.72;
  const foot = bird ? '#FF9A2E' : main;
  const tail = {
    fox: () => { const t = group(ball('#F2742B', [0, 0, 0], [0.3, 0.55, 0.3]), ball('#FFF8EF', [0, 0.42, 0], [0.2, 0.26, 0.2])); t.position.set(0.72, 0.65, -0.42); t.rotation.z = -0.75; return t; },
    cat: () => tube([[0.3, 0.3, -0.5], [0.85, 0.35, -0.5], [1.02, 0.8, -0.4], [0.88, 1.05, -0.35]], 0.11, '#7d8aa0'),
    bunny: () => ball('#ffffff', [0, 0.4, -0.62], 0.22),
    dog: () => tube([[0.3, 0.4, -0.5], [0.7, 0.6, -0.5], [0.8, 0.95, -0.45]], 0.1, '#96592C'),
  }[name];
  return group(
    h, painted(main, [0.68, 0.66, 0.58], (x, y, z) => [[belly, z > 0 ? spot(x, y, 0, -0.08, 0.62, 0.74, 0.06) : 0]], [0, 0.6, 0]),
    both((s) => ball(foot, [s * 0.32, 0.1, 0.3], [0.23, 0.12, 0.3])),
    both((s) => { const a = ball(name === 'dog' ? '#C98444' : main, [s * 0.66, 0.72, 0.12], [0.15, 0.32, 0.17]); a.rotation.z = s * (happy ? 2.2 : 0.55); if (happy) a.position.set(s * 0.78, 0.98, 0.1); return a; }),
    tail?.(),
  );
}

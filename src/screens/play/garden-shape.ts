type Point = [number, number];

const key = ([x, y]: Point) => `${x},${y}`;

/**
 * The outline of one garden as an SVG path with rounded corners.
 * The garden is pulled in by `gap` on every side, so neighbours never touch.
 */
export function gardenShape(
  regions: number[],
  n: number,
  garden: number,
  size: number,
  gap: number,
  radius: number,
): string {
  const inside = (r: number, c: number) => r >= 0 && c >= 0 && r < n && c < n && regions[r * n + c] === garden;
  // Edges run clockwise, so the garden is always on the right hand side.
  const edges = new Map<string, { from: Point; to: Point }[]>();
  const add = (from: Point, to: Point) => edges.set(key(from), [...(edges.get(key(from)) ?? []), { from, to }]);
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (!inside(r, c)) continue;
      if (!inside(r - 1, c)) add([c, r], [c + 1, r]);
      if (!inside(r, c + 1)) add([c + 1, r], [c + 1, r + 1]);
      if (!inside(r + 1, c)) add([c + 1, r + 1], [c, r + 1]);
      if (!inside(r, c - 1)) add([c, r + 1], [c, r]);
    }
  }

  const paths: string[] = [];
  while (edges.size > 0) {
    const loop: { at: Point; dir: Point }[] = [];
    let at = [...edges.values()][0][0].from;
    let dir: Point | null = null;
    for (;;) {
      const options = edges.get(key(at));
      if (!options) break;
      // Where two squares only meet at a corner, turning right keeps them apart.
      const right: Point | null = dir && [-dir[1], dir[0]];
      const pick = Math.max(
        0,
        options.findIndex((e) => right && e.to[0] - e.from[0] === right[0] && e.to[1] - e.from[1] === right[1]),
      );
      const [edge] = options.splice(pick, 1);
      if (options.length === 0) edges.delete(key(at));
      dir = [edge.to[0] - edge.from[0], edge.to[1] - edge.from[1]];
      loop.push({ at, dir });
      at = edge.to;
    }

    const corners = loop.flatMap(({ at: [x, y], dir: out }, i) => {
      const into = loop[(i + loop.length - 1) % loop.length].dir;
      if (into[0] === out[0] && into[1] === out[1]) return [];
      const px = x * size + gap * (-into[1] - out[1]);
      const py = y * size + gap * (into[0] + out[0]);
      return [
        `${px - into[0] * radius} ${py - into[1] * radius} Q${px} ${py} ${px + out[0] * radius} ${py + out[1] * radius}`,
      ];
    });
    paths.push(`M${corners.join('L')}Z`);
  }
  return paths.join('');
}

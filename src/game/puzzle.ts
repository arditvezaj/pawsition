import { brokenHabit, catMeetsDog, isWater, type Habit } from './habits.ts';

/**
 * A square board split into `size` gardens. Exactly one pet lives in every row,
 * column and garden, and no two pets touch, not even diagonally.
 * Cells are numbered left to right, top to bottom.
 */
export type Puzzle = {
  size: number;
  /** Garden index (0..size-1) of every cell. */
  regions: number[];
  /** Cell of the pet in each row. */
  solution: number[];
  /** Which entry of the garden palette each garden uses. */
  colors: number[];
  /** Pets whose special rule applies on this board. Classic boards have none. */
  habits?: Habit[];
  /** Squares covered by water, where no pet can live. */
  water?: number[];
};

/** Two pets that break one of the classic rules: same row, column or garden, or touching. */
export function basicClash(p: Puzzle, a: number, b: number): boolean {
  if (a === b) return false;
  const n = p.size;
  const dr = Math.abs(Math.floor(a / n) - Math.floor(b / n));
  const dc = Math.abs((a % n) - (b % n));
  return dr === 0 || dc === 0 || (dr === 1 && dc === 1) || p.regions[a] === p.regions[b];
}

/** Two pets that cannot both be there, by the classic rules or by habit. */
export const clash = (p: Puzzle, a: number, b: number) => a !== b && (basicClash(p, a, b) || catMeetsDog(p, a, b));

/** Whether this square's own pet could ever live on it. */
export const isHabitable = (p: Puzzle, cell: number) => !isWater(p, cell) && brokenHabit(p, cell) === null;

export function neighbours(size: number, cell: number): number[] {
  const r = Math.floor(cell / size);
  const c = cell % size;
  const out: number[] = [];
  if (r > 0) out.push(cell - size);
  if (r < size - 1) out.push(cell + size);
  if (c > 0) out.push(cell - 1);
  if (c < size - 1) out.push(cell + 1);
  return out;
}

/** Plain brute-force search, independent of the logic solver. Stops at `limit`. */
export function countSolutions(p: Puzzle, limit = 2): number {
  const n = p.size;
  const pets: number[] = [];
  let found = 0;
  const search = (row: number) => {
    if (row === n) {
      found++;
      return;
    }
    for (let cell = row * n; cell < (row + 1) * n && found < limit; cell++) {
      if (!isHabitable(p, cell) || pets.some((other) => clash(p, other, cell))) continue;
      pets.push(cell);
      search(row + 1);
      pets.pop();
    }
  };
  search(0);
  return found;
}

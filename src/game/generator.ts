import type { Habit } from './habits.ts';
import { solveByLogic } from './logic.ts';
import { petName } from './names.ts';
import { clash, countSolutions, isHabitable, neighbours, type Puzzle } from './puzzle.ts';
import { createRng, pick, shuffle, type Rng } from './rng.ts';

export const PALETTE_SIZE = 8;
const REPAIRS_PER_TRY = 60;

export type Generated = Puzzle & { difficulty: number };

function randomSolution(rng: Rng, n: number): number[] {
  const place = (columns: number[]): number[] | null => {
    if (columns.length === n) return columns;
    const last = columns.at(-1) ?? -9;
    for (const c of shuffle(rng, [...Array(n).keys()])) {
      if (columns.includes(c) || Math.abs(c - last) < 2) continue;
      const done = place([...columns, c]);
      if (done) return done;
    }
    return null;
  };
  return place([])!.map((c, row) => row * n + c);
}

/** Grows one connected garden around each pet until the board is full. */
function growRegions(rng: Rng, n: number, solution: number[]): number[] {
  const regions = new Array<number>(n * n).fill(-1);
  solution.forEach((cell, i) => (regions[cell] = i));
  for (let left = n * n - n; left > 0; left--) {
    const edge = regions.flatMap((g, c) =>
      g < 0 && neighbours(n, c).some((x) => regions[x] >= 0) ? [c] : [],
    );
    const cell = pick(rng, edge);
    regions[cell] = pick(rng, neighbours(n, cell).map((x) => regions[x]).filter((g) => g >= 0));
  }
  return regions;
}

/** Whether a garden stays in one piece after losing `cell`. */
function staysConnected(n: number, regions: number[], cell: number): boolean {
  const garden = regions[cell];
  const cells = regions.flatMap((g, c) => (g === garden && c !== cell ? [c] : []));
  if (cells.length === 0) return false;
  const seen = new Set([cells[0]]);
  const queue = [cells[0]];
  while (queue.length) {
    for (const x of neighbours(n, queue.pop()!)) {
      if (x !== cell && regions[x] === garden && !seen.has(x)) {
        seen.add(x);
        queue.push(x);
      }
    }
  }
  return seen.size === cells.length;
}

/** One-square gardens give the answer away, so big boards have none and small ones at most one. */
function hasGoodShape(n: number, regions: number[], water: number[] = []): boolean {
  const sizes = new Array<number>(n).fill(0);
  regions.forEach((g, c) => !water.includes(c) && sizes[g]++);
  return sizes.filter((s) => s === 1).length <= (n >= 7 ? 0 : 1);
}

const DECOY_PONDS = 2;

/**
 * Chooses which pet gets which garden, and where the water goes, so that the
 * solution respects every habit. Returns null when this board cannot do it.
 */
function addHabits(rng: Rng, board: Puzzle, habits: Habit[]): Puzzle | null {
  const { size, solution } = board;
  const palette = [...Array(PALETTE_SIZE).keys()];
  const needed = palette.filter((color) => {
    const pet = petName(color);
    return habits.some((h) => h === pet) || (pet === 'dog' && habits.includes('cat'));
  });
  for (let i = 0; i < 40; i++) {
    const others = shuffle(rng, palette.filter((c) => !needed.includes(c)));
    const colors = shuffle(rng, [...needed, ...others.slice(0, size - needed.length)]);
    let water: number[] | undefined;
    if (habits.includes('penguin')) {
      const free = (cells: number[]) => cells.filter((c) => !solution.includes(c));
      const home = solution[colors.findIndex((c) => petName(c) === 'penguin')];
      const pond = pick(rng, free(neighbours(size, home)));
      const rest = free([...Array(size * size).keys()]).filter((c) => c !== pond);
      water = [pond, ...shuffle(rng, rest).slice(0, DECOY_PONDS)];
    }
    const puzzle: Puzzle = { ...board, colors, habits, ...(water && { water }) };
    const fits = solution.every((a) => isHabitable(puzzle, a) && solution.every((b) => !clash(puzzle, a, b)));
    if (fits) return puzzle;
  }
  return null;
}

/** A habit is only worth having if the puzzle has several answers without it. */
const needsEveryHabit = (p: Puzzle) =>
  (p.habits ?? []).every((habit) => countSolutions({ ...p, habits: p.habits!.filter((h) => h !== habit) }) > 1);

/**
 * Makes a puzzle that can be solved by logic alone, which also means it has
 * exactly one solution. When the solver gets stuck, one undecided square moves
 * to a neighbouring garden and the solver tries again.
 *
 * With `habits`, those pets follow their special rule and every rule matters.
 */
export function generatePuzzle(size: number, seed: number, habits: Habit[] = []): Generated {
  const steps = generateInSteps(size, seed, habits);
  for (;;) {
    const step = steps.next();
    if (step.done) return step.value;
  }
}

/** The same work as generatePuzzle, pausing after each short step so the screen can stay smooth. */
export function* generateInSteps(size: number, seed: number, habits: Habit[] = []): Generator<void, Generated> {
  const rng = createRng(seed);
  for (;;) {
    const solution = randomSolution(rng, size);
    const regions = growRegions(rng, size, solution);
    if (!hasGoodShape(size, regions)) continue;
    const colors = shuffle(rng, [...Array(PALETTE_SIZE).keys()]).slice(0, size);
    const classic: Puzzle = { size, regions, solution, colors };
    const puzzle = habits.length ? addHabits(rng, classic, habits) : classic;
    if (!puzzle || !hasGoodShape(size, regions, puzzle.water)) continue;

    for (let i = 0; i < REPAIRS_PER_TRY; i++) {
      yield;
      const result = solveByLogic(puzzle);
      if (result.solved) {
        if (needsEveryHabit(puzzle)) return { ...puzzle, difficulty: result.difficulty };
        break;
      }
      const moves = result.open.flatMap((cell) => {
        if (solution.includes(cell) || !staysConnected(size, regions, cell)) return [];
        return neighbours(size, cell)
          .filter((x) => regions[x] !== regions[cell])
          .map((x) => [cell, regions[x]] as const);
      });
      if (moves.length === 0) break;
      const [cell, garden] = pick(rng, moves);
      const before = regions[cell];
      regions[cell] = garden;
      if (!hasGoodShape(size, regions, puzzle.water)) regions[cell] = before;
    }
  }
}

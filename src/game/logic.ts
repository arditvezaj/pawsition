import { brokenHabit, catMeetsDog, isWater, type Habit } from './habits.ts';
import type { Puzzle } from './puzzle.ts';

export type Unit = { kind: 'row' | 'column' | 'garden'; index: number };

/** One deduction a person could make, with what it is based on. */
export type Step = {
  reason:
    | { type: 'home'; pet: number }
    | { type: 'habit'; habit: Habit }
    | { type: 'last'; unit: Unit }
    | { type: 'blocks'; unit: Unit }
    | { type: 'gardensInLines'; gardens: number[]; lines: Unit[] }
    | { type: 'linesInGardens'; gardens: number[]; lines: Unit[] };
  /** Cells the deduction is based on. */
  focus: number[];
  /** Cell that must hold a pet. */
  place?: number;
  /** Cells that cannot hold a pet. */
  remove: number[];
  /** How hard the deduction is to spot. */
  cost: number;
};

/** A set of up to 64 cells, stored as two 32-bit masks. This keeps the solver fast on phones. */
type Cells = { lo: number; hi: number };

const has = (s: Cells, c: number) => ((c < 32 ? s.lo >>> c : s.hi >>> (c - 32)) & 1) === 1;
const isEmpty = (s: Cells) => (s.lo | s.hi) === 0;
const add = (s: Cells, c: number) => {
  if (c < 32) s.lo |= 1 << c;
  else s.hi |= 1 << (c - 32);
};
const drop = (s: Cells, c: number) => {
  if (c < 32) s.lo &= ~(1 << c);
  else s.hi &= ~(1 << (c - 32));
};
const list = (s: Cells): number[] => {
  const out: number[] = [];
  for (let m = s.lo; m; m &= m - 1) out.push(31 - Math.clz32(m & -m));
  for (let m = s.hi; m; m &= m - 1) out.push(63 - Math.clz32(m & -m));
  return out;
};
const count32 = (mask: number) => {
  let k = 0;
  for (let m = mask; m; m &= m - 1) k++;
  return k;
};

type Table = {
  units: { unit: Unit; cells: Cells }[];
  clashes: Cells[];
  /** Squares each habit rules out for its own pet. */
  habits: { habit: Habit; garden: number; banned: Cells }[];
};

function buildTable(p: Puzzle): Table {
  const n = p.size;
  const total = n * n;
  const units: Table['units'] = [];
  for (const kind of ['garden', 'row', 'column'] as const) {
    for (let index = 0; index < n; index++) units.push({ unit: { kind, index }, cells: { lo: 0, hi: 0 } });
  }
  for (let cell = 0; cell < total; cell++) {
    add(units[p.regions[cell]].cells, cell);
    add(units[n + Math.floor(cell / n)].cells, cell);
    add(units[2 * n + (cell % n)].cells, cell);
  }
  const clashes: Cells[] = [];
  for (let cell = 0; cell < total; cell++) {
    const r = Math.floor(cell / n);
    const c = cell % n;
    const mine = [units[p.regions[cell]].cells, units[n + r].cells, units[2 * n + c].cells];
    const seen = { lo: mine[0].lo | mine[1].lo | mine[2].lo, hi: mine[0].hi | mine[1].hi | mine[2].hi };
    for (const dr of [-1, 1]) {
      for (const dc of [-1, 1]) {
        if (r + dr >= 0 && r + dr < n && c + dc >= 0 && c + dc < n) add(seen, cell + dr * n + dc);
      }
    }
    drop(seen, cell);
    clashes.push(seen);
  }
  const habits: Table['habits'] = [];
  if (p.habits?.length) {
    for (let a = 0; a < total; a++) {
      for (let b = 0; b < total; b++) if (a !== b && catMeetsDog(p, a, b)) add(clashes[a], b);
      const habit = brokenHabit(p, a);
      if (!habit) continue;
      let entry = habits.find((h) => h.habit === habit);
      if (!entry) habits.push((entry = { habit, garden: p.regions[a], banned: { lo: 0, hi: 0 } }));
      add(entry.banned, a);
    }
  }
  return { units, clashes, habits };
}

/** Every bit mask below 256, grouped by how many bits it has. */
const MASKS_BY_COUNT: number[][] = Array.from({ length: 9 }, () => []);
for (let m = 0; m < 256; m++) MASKS_BY_COUNT[count32(m)].push(m);

/** Finds the easiest next deduction. `open` holds the cells that might still have a pet. */
function nextStep(p: Puzzle, t: Table, open: Cells, pets: number[]): Step | null {
  const n = p.size;

  for (const pet of pets) {
    const gone = { lo: open.lo & t.clashes[pet].lo, hi: open.hi & t.clashes[pet].hi };
    if (!isEmpty(gone)) return { reason: { type: 'home', pet }, focus: [pet], remove: list(gone), cost: 0 };
  }

  for (const { habit, garden, banned } of t.habits) {
    const gone = { lo: open.lo & banned.lo, hi: open.hi & banned.hi };
    if (isEmpty(gone)) continue;
    const { cells } = t.units[garden];
    const focus = list({ lo: open.lo & cells.lo & ~banned.lo, hi: open.hi & cells.hi & ~banned.hi });
    return { reason: { type: 'habit', habit }, focus, remove: list(gone), cost: 1 };
  }

  const todo: { unit: Unit; free: Cells; size: number }[] = [];
  for (const u of t.units) {
    if (pets.some((c) => has(u.cells, c))) continue;
    const free = { lo: open.lo & u.cells.lo, hi: open.hi & u.cells.hi };
    const size = count32(free.lo) + count32(free.hi);
    if (size === 0) return null;
    todo.push({ unit: u.unit, free, size });
  }
  todo.sort((a, b) => a.size - b.size);
  if (todo.length === 0) return null;

  if (todo[0].size === 1) {
    const [place] = list(todo[0].free);
    return { reason: { type: 'last', unit: todo[0].unit }, focus: [place], place, remove: [], cost: 1 };
  }

  for (const { unit, free } of todo) {
    const gone = { lo: open.lo, hi: open.hi };
    const focus = list(free);
    for (const c of focus) {
      gone.lo &= t.clashes[c].lo;
      gone.hi &= t.clashes[c].hi;
      if (isEmpty(gone)) break;
    }
    if (!isEmpty(gone)) return { reason: { type: 'blocks', unit }, focus, remove: list(gone), cost: 2 };
  }

  // A group of k gardens that only fits in k lines (or the reverse) keeps everyone else out.
  const openCells = list(open);
  const left = n - pets.length;
  const tables = (['row', 'column'] as const).map((kind) => {
    const lineOf = (c: number) => (kind === 'row' ? Math.floor(c / n) : c % n);
    const linesOf = new Array<number>(n).fill(0);
    const gardensOf = new Array<number>(n).fill(0);
    for (const c of openCells) {
      linesOf[p.regions[c]] |= 1 << lineOf(c);
      gardensOf[lineOf(c)] |= 1 << p.regions[c];
    }
    return { kind, lineOf, linesOf, gardensOf };
  });
  const indexes = (mask: number) => list({ lo: mask, hi: 0 });
  /** Union of the masks of every member, or 0 when a member is already settled. */
  const union = (group: number, masks: number[]) => {
    let all = 0;
    for (let i = 0; i < n; i++) {
      if (!(group & (1 << i))) continue;
      if (masks[i] === 0) return 0;
      all |= masks[i];
    }
    return all;
  };

  for (let k = 2; k <= Math.min(4, left - 1); k++) {
    for (const { kind, lineOf, linesOf, gardensOf } of tables) {
      for (const type of ['gardensInLines', 'linesInGardens'] as const) {
        const masks = type === 'gardensInLines' ? linesOf : gardensOf;
        for (const group of MASKS_BY_COUNT[k]) {
          if (group >= 1 << n) break;
          const covered = union(group, masks);
          if (count32(covered) !== k) continue;
          const gardens = type === 'gardensInLines' ? group : covered;
          const lines = type === 'gardensInLines' ? covered : group;
          const focus: number[] = [];
          const remove: number[] = [];
          for (const c of openCells) {
            const inGarden = (gardens >> p.regions[c]) & 1;
            const inLine = (lines >> lineOf(c)) & 1;
            if (inGarden && inLine) focus.push(c);
            else if (type === 'gardensInLines' ? inLine : inGarden) remove.push(c);
          }
          if (remove.length === 0) continue;
          return {
            reason: { type, gardens: indexes(gardens), lines: indexes(lines).map((index) => ({ kind, index })) },
            focus,
            remove,
            cost: 3 * k,
          };
        }
      }
    }
  }
  return null;
}

/** Every square that is not water. */
const allCells = (p: Puzzle): Cells => {
  const s = { lo: 0, hi: 0 };
  for (let c = 0; c < p.size * p.size; c++) if (!isWater(p, c)) add(s, c);
  return s;
};

/** The next deduction from a board where some pets are placed and some cells are crossed out. */
export function deduce(p: Puzzle, pets: number[], crossed: number[]): Step | null {
  const open = allCells(p);
  for (const c of [...pets, ...crossed]) drop(open, c);
  return nextStep(p, buildTable(p), open, pets);
}

export type Solve = {
  solved: boolean;
  pets: number[];
  /** Total cost of the deductions, used to order levels. */
  difficulty: number;
  /** Cells still undecided when the solver got stuck. */
  open: number[];
};

/** Solves with deductions only, never guessing. */
export function solveByLogic(p: Puzzle): Solve {
  const table = buildTable(p);
  const open = allCells(p);
  const pets: number[] = [];
  let difficulty = 0;
  while (pets.length < p.size) {
    const step = nextStep(p, table, open, pets);
    if (!step) break;
    difficulty += step.cost;
    for (const c of step.remove) drop(open, c);
    if (step.place !== undefined) {
      pets.push(step.place);
      drop(open, step.place);
    }
  }
  return { solved: pets.length === p.size, pets: pets.sort((a, b) => a - b), difficulty, open: list(open) };
}

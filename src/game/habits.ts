import type { PetName } from './names.ts';
import { petName } from './names.ts';
import type { Puzzle } from './puzzle.ts';

/** Pets with a special rule, in the order the levels introduce them. */
export const HABITS = ['owl', 'bunny', 'penguin', 'cat'] as const satisfies readonly PetName[];
export type Habit = (typeof HABITS)[number];

export const HABIT_TEXT: Record<Habit, { short: string; rule: string }> = {
  owl: { short: 'On the edge', rule: 'The owl only lives on the edge of the board.' },
  bunny: { short: 'Off the edge', rule: 'The bunny never lives on the edge of the board.' },
  penguin: { short: 'Beside water', rule: 'The penguin only lives right beside water, not diagonally.' },
  cat: { short: 'Never diagonal', rule: 'The cat and the dog never share a diagonal, however far apart.' },
};

export const petAt = (p: Puzzle, cell: number): PetName => petName(p.colors[p.regions[cell]]);

export const isWater = (p: Puzzle, cell: number) => p.water?.includes(cell) ?? false;

/** The habit that stops this square's own pet from living on it, if any. */
export function brokenHabit(p: Puzzle, cell: number): Habit | null {
  const n = p.size;
  const pet = petAt(p, cell);
  const habit = p.habits?.find((h) => h === pet);
  if (!habit) return null;
  const r = Math.floor(cell / n);
  const c = cell % n;
  const onEdge = r === 0 || c === 0 || r === n - 1 || c === n - 1;
  switch (habit) {
    case 'owl':
      return onEdge ? null : habit;
    case 'bunny':
      return onEdge ? habit : null;
    case 'penguin': {
      const beside = p.water?.some((w) => Math.abs(Math.floor(w / n) - r) + Math.abs((w % n) - c) === 1);
      return beside ? null : habit;
    }
    case 'cat':
      return null; // Depends on where the dog is: see catMeetsDog.
  }
}

/** Whether two squares would put the cat and the dog on one diagonal. */
export function catMeetsDog(p: Puzzle, a: number, b: number): boolean {
  if (!p.habits?.includes('cat')) return false;
  const pets = [petAt(p, a), petAt(p, b)];
  if (!pets.includes('cat') || !pets.includes('dog')) return false;
  const n = p.size;
  return Math.abs(Math.floor(a / n) - Math.floor(b / n)) === Math.abs((a % n) - (b % n));
}

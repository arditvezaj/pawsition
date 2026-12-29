import type { Hint } from './board.ts';
import { solveByLogic } from './logic.ts';
import type { Puzzle } from './puzzle.ts';

/** Hints left in one puzzle, and the way to earning one back. */
export type Help = {
  left: number;
  max: number;
  /** Pets found in a row without a mistake or a paid hint. */
  streak: number;
  /** Homes that can no longer add to the streak, so finding a pet twice never pays twice. */
  counted: number[];
  /** Hints already paid for. Seeing one again is free. */
  shown: string[];
};

/** Pets to find in a row to earn a hint back. */
export const EARN_AFTER = 3;
const MOST = 4;
const REASONING_PER_HINT = 8;

/** One hint for every puzzle, and more the more reasoning it takes to solve. */
export const hintsFor = (puzzle: Puzzle) =>
  Math.min(MOST, 1 + Math.floor(solveByLogic(puzzle).difficulty / REASONING_PER_HINT));

export function freshHelp(puzzle: Puzzle): Help {
  const max = hintsFor(puzzle);
  return { left: max, max, streak: 0, counted: [], shown: [] };
}

const keyOf = (hint: Hint) => `${hint.focus.join()}:${hint.text}`;

/** Pays for a hint. Returns null when there are none left to pay with. */
export function payFor(help: Help, hint: Hint, puzzle: Puzzle): Help | null {
  const key = keyOf(hint);
  if (hint.free || help.shown.includes(key)) return help;
  if (help.left <= 0) return null;
  const given = hint.changes.map(({ cell }) => cell).filter((c) => puzzle.solution.includes(c));
  return {
    ...help,
    left: help.left - 1,
    streak: 0,
    counted: [...help.counted, ...given],
    shown: [...help.shown, key],
  };
}

/** Counts a pet the player found alone. Every third in a row gives a used hint back. */
export function countFind(help: Help, cell: number): Help {
  if (help.counted.includes(cell)) return help;
  const counted = [...help.counted, cell];
  const streak = help.streak + 1;
  if (streak < EARN_AFTER || help.left >= help.max) return { ...help, counted, streak };
  return { ...help, counted, streak: 0, left: help.left + 1 };
}

/** Said when the player asks for a hint and has none left. */
export function noHintsText(help: Help, petsToFind: number): string {
  const needed = Math.max(1, EARN_AFTER - help.streak);
  if (petsToFind < needed) return 'No hints left, but you’re nearly there. You can do this!';
  const pets = needed === 1 ? 'the next pet' : `${needed} pets in a row`;
  return `No hints left. Find ${pets} without a mistake to earn one.`;
}

import 'expo-sqlite/localStorage/install';

import { MAX_HEARTS, type Mark } from '@/game/board';
import type { Help } from '@/game/help';

const SOLVED_KEY = 'solved';

function read<T>(key: string, fallback: T): T {
  try {
    const text = globalThis.localStorage.getItem(key);
    return text ? (JSON.parse(text) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    globalThis.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be full or blocked in a private window. The game still plays without saving.
  }
}

/** Ids of every solved puzzle, such as "4" or "daily-2026-12-29". */
export const loadSolved = () => new Set(read<string[]>(SOLVED_KEY, []));

export function saveSolved(id: string) {
  const solved = loadSolved();
  if (!solved.has(id)) write(SOLVED_KEY, [...solved, id]);
}

export type SavedBoard = { cells: Mark[]; hearts: number; misses?: number[]; help?: Help };

export function loadBoard(id: string): SavedBoard | null {
  const saved = read<SavedBoard | Mark[] | null>(`board-${id}`, null);
  // Boards saved before hearts existed are a plain list of marks.
  return Array.isArray(saved) ? { cells: saved, hearts: MAX_HEARTS } : saved;
}

export const saveBoard = (id: string, board: SavedBoard) => write(`board-${id}`, board);

export const loadSoundOn = () => read<boolean>('sound', true);
export const saveSoundOn = (on: boolean) => write('sound', on);

/** The difficulty last chosen on the home screen. */
export const loadDifficulty = () => read<number>('difficulty', 0);
export const saveDifficulty = (difficulty: number) => write('difficulty', difficulty);

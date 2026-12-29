import 'expo-sqlite/localStorage/install';

import type { Mark } from '@/game/board';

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

export const loadBoard = (id: string) => read<Mark[] | null>(`board-${id}`, null);
export const saveBoard = (id: string, cells: Mark[]) => write(`board-${id}`, cells);

export const loadSoundOn = () => read<boolean>('sound', true);
export const saveSoundOn = (on: boolean) => write('sound', on);

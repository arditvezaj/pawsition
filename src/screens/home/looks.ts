import type { PetName } from '@/game/names';
import type { Tint } from '@/theme';

/** The pet and colour of each difficulty, in the order of DIFFICULTIES. */
export const LOOKS: { pet: PetName; tint: Tint; strong: string }[] = [
  { pet: 'chick', tint: 'green', strong: '#3DB487' },
  { pet: 'bunny', tint: 'blue', strong: '#5C9BEA' },
  { pet: 'fox', tint: 'coral', strong: '#F0764F' },
  { pet: 'owl', tint: 'purple', strong: '#9473DD' },
];

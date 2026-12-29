/** Garden colours and the pet that lives in each. The order matches `gardens` in src/theme.ts. */
const NAMES = [
  { garden: 'coral', pet: 'cat' },
  { garden: 'yellow', pet: 'penguin' },
  { garden: 'blue', pet: 'dog' },
  { garden: 'purple', pet: 'chick' },
  { garden: 'green', pet: 'bunny' },
  { garden: 'pink', pet: 'frog' },
  { garden: 'sand', pet: 'owl' },
  { garden: 'teal', pet: 'fox' },
] as const;

export type PetName = (typeof NAMES)[number]['pet'];

export const gardenName = (color: number) => NAMES[color].garden;
export const petName = (color: number): PetName => NAMES[color].pet;
export const colorOf = (pet: PetName) => NAMES.findIndex((n) => n.pet === pet);

import type { PetName } from './names.ts';

/** Said when a pet finds its home. Short, so it can be read in a glance. */
const FOR_PET: Record<PetName, string[]> = {
  cat: ['Purrfect!', 'Meow-velous!', 'Clever cat!'],
  penguin: ['Ice work!', 'So cool!', 'Brrrilliant!'],
  dog: ['Good spot!', 'Pawsome!', 'Top dog!'],
  chick: ['Egg-cellent!', 'Cheep cheep, hooray!', 'Sunny thinking!'],
  bunny: ['Hoppy days!', 'Some bunny is smart!', 'What a leap!'],
  frog: ['Toad-ally right!', 'Ribbiting!', 'Hop to it!'],
  owl: ['So wise!', 'What a hoot!', 'Owl-standing!'],
  fox: ['Foxy thinking!', 'Sly move!', 'Fan-fox-tic!'],
};

/** Picks a phrase that changes with the pet and with how many are already home. */
export function praise(pet: PetName, found: number): string {
  const words = FOR_PET[pet];
  return words[found % words.length];
}

export function progressText(pet: PetName, left: number): string {
  if (left === 1) return `The ${pet} is home. Just one more, you’ve got this!`;
  if (left === 2) return `The ${pet} is home. Only two to go!`;
  return `The ${pet} is home. ${left} more to find, keep going!`;
}

export const earnedText = (pet: PetName, left: number) =>
  `The ${pet} is home, and you earned a hint! ${left === 1 ? 'Just one more' : `${left} more`} to find.`;

export const winTitle = (hearts: number) =>
  hearts === 3 ? 'Flawless!' : hearts === 2 ? 'Wonderful!' : 'You did it!';

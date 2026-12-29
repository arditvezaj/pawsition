import layout from '@/assets/3d/garden.json';
import type { PetName } from '@/game/names';

/** Pictures rendered from the 3D models in tools/render-3d. */
export const PETS: Record<PetName, { calm: number; happy: number; spin: number; figure: number }> = {
  cat: {
    calm: require('@/assets/3d/pet-cat.webp'),
    happy: require('@/assets/3d/pet-cat-happy.webp'),
    spin: require('@/assets/3d/spin-cat.webp'),
    figure: require('@/assets/3d/figure-cat.webp'),
  },
  penguin: {
    calm: require('@/assets/3d/pet-penguin.webp'),
    happy: require('@/assets/3d/pet-penguin-happy.webp'),
    spin: require('@/assets/3d/spin-penguin.webp'),
    figure: require('@/assets/3d/figure-penguin.webp'),
  },
  dog: {
    calm: require('@/assets/3d/pet-dog.webp'),
    happy: require('@/assets/3d/pet-dog-happy.webp'),
    spin: require('@/assets/3d/spin-dog.webp'),
    figure: require('@/assets/3d/figure-dog.webp'),
  },
  chick: {
    calm: require('@/assets/3d/pet-chick.webp'),
    happy: require('@/assets/3d/pet-chick-happy.webp'),
    spin: require('@/assets/3d/spin-chick.webp'),
    figure: require('@/assets/3d/figure-chick.webp'),
  },
  bunny: {
    calm: require('@/assets/3d/pet-bunny.webp'),
    happy: require('@/assets/3d/pet-bunny-happy.webp'),
    spin: require('@/assets/3d/spin-bunny.webp'),
    figure: require('@/assets/3d/figure-bunny.webp'),
  },
  frog: {
    calm: require('@/assets/3d/pet-frog.webp'),
    happy: require('@/assets/3d/pet-frog-happy.webp'),
    spin: require('@/assets/3d/spin-frog.webp'),
    figure: require('@/assets/3d/figure-frog.webp'),
  },
  owl: {
    calm: require('@/assets/3d/pet-owl.webp'),
    happy: require('@/assets/3d/pet-owl-happy.webp'),
    spin: require('@/assets/3d/spin-owl.webp'),
    figure: require('@/assets/3d/figure-owl.webp'),
  },
  fox: {
    calm: require('@/assets/3d/pet-fox.webp'),
    happy: require('@/assets/3d/pet-fox-happy.webp'),
    spin: require('@/assets/3d/spin-fox.webp'),
    figure: require('@/assets/3d/figure-fox.webp'),
  },
};

export const ICONS = {
  calendar: require('@/assets/3d/icon-calendar.webp'),
  clear: require('@/assets/3d/icon-clear.webp'),
  done: require('@/assets/3d/icon-done.webp'),
  flame: require('@/assets/3d/icon-flame.webp'),
  gift: require('@/assets/3d/icon-gift.webp'),
  heart: require('@/assets/3d/icon-heart.webp'),
  heartLost: require('@/assets/3d/icon-heartLost.webp'),
  hint: require('@/assets/3d/icon-hint.webp'),
  home: require('@/assets/3d/icon-home.webp'),
  next: require('@/assets/3d/icon-next.webp'),
  paw: require('@/assets/3d/icon-paw.webp'),
  restart: require('@/assets/3d/icon-restart.webp'),
  soundOff: require('@/assets/3d/icon-soundOff.webp'),
  soundOn: require('@/assets/3d/icon-soundOn.webp'),
  star: require('@/assets/3d/icon-star.webp'),
  undo: require('@/assets/3d/icon-undo.webp'),
  wand: require('@/assets/3d/icon-wand.webp'),
} as const;

export type IconName = keyof typeof ICONS;

/** The empty beds of the home scene, with the pets' shadows on them. */
export const GARDEN = require('@/assets/3d/garden.webp');

export type GardenSpot = { name: PetName; left: number; top: number; width: number; height: number };

/** Where each pet stands, as parts of the scene, from the back row to the front. */
export const GARDEN_LAYOUT = layout as { aspect: number; pets: GardenSpot[] };

export const GARDEN_PETS: Record<PetName, { calm: number; happy: number }> = {
  cat: {
    calm: require('@/assets/3d/garden-cat.webp'),
    happy: require('@/assets/3d/garden-cat-happy.webp'),
  },
  penguin: {
    calm: require('@/assets/3d/garden-penguin.webp'),
    happy: require('@/assets/3d/garden-penguin-happy.webp'),
  },
  dog: {
    calm: require('@/assets/3d/garden-dog.webp'),
    happy: require('@/assets/3d/garden-dog-happy.webp'),
  },
  chick: {
    calm: require('@/assets/3d/garden-chick.webp'),
    happy: require('@/assets/3d/garden-chick-happy.webp'),
  },
  bunny: {
    calm: require('@/assets/3d/garden-bunny.webp'),
    happy: require('@/assets/3d/garden-bunny-happy.webp'),
  },
  frog: {
    calm: require('@/assets/3d/garden-frog.webp'),
    happy: require('@/assets/3d/garden-frog-happy.webp'),
  },
  owl: {
    calm: require('@/assets/3d/garden-owl.webp'),
    happy: require('@/assets/3d/garden-owl-happy.webp'),
  },
  fox: {
    calm: require('@/assets/3d/garden-fox.webp'),
    happy: require('@/assets/3d/garden-fox-happy.webp'),
  },
};

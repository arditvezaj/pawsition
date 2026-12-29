import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import { useSyncExternalStore } from 'react';

import type { PetName } from '@/game/names';
import { loadSoundOn, saveSoundOn } from '@/storage';

const FOUND = [
  require('@/assets/sounds/found-1.wav'),
  require('@/assets/sounds/found-2.wav'),
  require('@/assets/sounds/found-3.wav'),
  require('@/assets/sounds/found-4.wav'),
  require('@/assets/sounds/found-5.wav'),
  require('@/assets/sounds/found-6.wav'),
  require('@/assets/sounds/found-7.wav'),
  require('@/assets/sounds/found-8.wav'),
];

const CALLS: Record<PetName, number> = {
  cat: require('@/assets/sounds/pet-cat.wav'),
  penguin: require('@/assets/sounds/pet-penguin.wav'),
  dog: require('@/assets/sounds/pet-dog.wav'),
  chick: require('@/assets/sounds/pet-chick.wav'),
  bunny: require('@/assets/sounds/pet-bunny.wav'),
  frog: require('@/assets/sounds/pet-frog.wav'),
  owl: require('@/assets/sounds/pet-owl.wav'),
  fox: require('@/assets/sounds/pet-fox.wav'),
};

const SOUNDS = {
  /** A mark drawn or rubbed out on the board. */
  cross: require('@/assets/sounds/cross.wav'),
  erase: require('@/assets/sounds/erase.wav'),
  /** A plain button. */
  button: require('@/assets/sounds/button.wav'),
  /** Opening a puzzle. */
  open: require('@/assets/sounds/open.wav'),
  undo: require('@/assets/sounds/undo.wav'),
  /** Clearing or restarting the board. */
  sweep: require('@/assets/sounds/sweep.wav'),
  /** The difficulty slider clicking into place. */
  slide: require('@/assets/sounds/slide.wav'),
  /** Asking for a hint when there are none left. */
  empty: require('@/assets/sounds/empty.wav'),
  miss: require('@/assets/sounds/miss.wav'),
  hint: require('@/assets/sounds/hint.wav'),
  lost: require('@/assets/sounds/lost.wav'),
  win: require('@/assets/sounds/win.wav'),
};

export type SoundName = keyof typeof SOUNDS;

type Voice = { players: AudioPlayer[]; next: number };
const voices = new Map<number, Voice>();

/** Quick marks overlap during a slide, so they take turns on a few players. */
const OVERLAP = 3;

function voice(source: number): Voice {
  let found = voices.get(source);
  if (!found) {
    const count = source === SOUNDS.cross || source === SOUNDS.erase ? OVERLAP : 1;
    found = { players: Array.from({ length: count }, () => createAudioPlayer(source)), next: 0 };
    voices.set(source, found);
  }
  return found;
}

let on = loadSoundOn();
const listeners = new Set<() => void>();

function start(source: number) {
  if (!on) return;
  const v = voice(source);
  const player = v.players[v.next];
  v.next = (v.next + 1) % v.players.length;
  // Sound is an extra. If the device refuses it, the game carries on in silence.
  try {
    // iOS closes the app if a sound is rewound before it has loaded. A new one is at its start anyway.
    if (!player.isLoaded || player.currentTime === 0) player.play();
    else
      player
        .seekTo(0)
        .then(() => player.play())
        .catch(() => {});
  } catch {}
}

/** Loads sounds ahead of time, so the first one is not late. */
function ready(sources: number[]) {
  // Follow the phone's silent switch and leave the player's own music running.
  setAudioModeAsync({ playsInSilentMode: false, interruptionMode: 'mixWithOthers' }).catch(() => {});
  if (on) sources.forEach(voice);
}

/** What a puzzle needs: its marks, its moments and the pets that live in it. */
export const readyPuzzle = (pets: PetName[]) =>
  ready([...Object.values(SOUNDS), ...FOUND.slice(0, pets.length), ...pets.map((pet) => CALLS[pet])]);
/** What the home screen needs: every pet and the buttons. */
export const readyHome = () => ready([...Object.values(CALLS), SOUNDS.button, SOUNDS.open, SOUNDS.slide]);

export const playSound = (name: SoundName) => start(SOUNDS[name]);

/** A garden pet says hello. */
export const playCall = (pet: PetName) => start(CALLS[pet]);

const CALL_AFTER_MS = 170;

/** Rings one note higher for every pet that is home, then the pet itself answers. */
export function playFound(pet: PetName, count: number) {
  start(FOUND[Math.min(count, FOUND.length) - 1]);
  setTimeout(() => start(CALLS[pet]), CALL_AFTER_MS);
}

export function useSoundOn(): [boolean, () => void] {
  const value = useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => on,
    () => on,
  );
  return [value, toggle];
}

function toggle() {
  on = !on;
  saveSoundOn(on);
  listeners.forEach((listener) => listener());
  playSound('button');
}

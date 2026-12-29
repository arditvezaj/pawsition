import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import { useSyncExternalStore } from 'react';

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

const HOPS = [
  require('@/assets/sounds/hop-1.wav'),
  require('@/assets/sounds/hop-2.wav'),
  require('@/assets/sounds/hop-3.wav'),
  require('@/assets/sounds/hop-4.wav'),
];

const SOUNDS = {
  cross: require('@/assets/sounds/cross.wav'),
  erase: require('@/assets/sounds/erase.wav'),
  button: require('@/assets/sounds/button.wav'),
  miss: require('@/assets/sounds/miss.wav'),
  hint: require('@/assets/sounds/hint.wav'),
  lost: require('@/assets/sounds/lost.wav'),
  win: require('@/assets/sounds/win.wav'),
};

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

export const readySounds = (pets: number) => ready([...Object.values(SOUNDS), ...FOUND.slice(0, pets)]);
export const readyHops = () => ready(HOPS);

export const playSound = (name: keyof typeof SOUNDS) => start(SOUNDS[name]);

/** Rings one note higher for every pet that is home. */
export const playFound = (count: number) => start(FOUND[Math.min(count, FOUND.length) - 1]);

/** A squeak for a garden pet. Swiping along a row plays rising notes. */
export const playHop = (pet: number) => start(HOPS[pet % HOPS.length]);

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

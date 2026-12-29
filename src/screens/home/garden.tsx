import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef } from 'react';
import { Platform, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { useReducedMotion, useSharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { GARDEN, GARDEN_LAYOUT } from '@/components/pictures';
import { playCall, readyHome } from '@/sound';

import { GardenPet, type Poke } from './garden-pet';

const PETS = GARDEN_LAYOUT.pets;
const IDLE_MS = 5000;

const poked = (now: Poke, pet: number, lean: number, quiet: boolean): Poke => {
  'worklet';
  return { counts: now.counts.map((count, i) => (i === pet ? count + 1 : count)), lean, quiet };
};

/** The pet under a point, given as parts of the scene. Later pets stand in front, so they win. */
function petUnder(x: number, y: number): number {
  'worklet';
  for (let i = PETS.length - 1; i >= 0; i--) {
    const p = PETS[i];
    if (x >= p.left && x <= p.left + p.width && y >= p.top && y <= p.top + p.height) return i;
  }
  return -1;
}

/** The pets on the home screen. Touch one, or swipe across them, and they jump and giggle. */
export function Garden({ style }: { style?: StyleProp<ViewStyle> }) {
  const reduced = useReducedMotion();
  const size = useSharedValue({ width: 1, height: 1 });
  const poke = useSharedValue<Poke>({ counts: PETS.map(() => 0), lean: 0, quiet: true });
  /** The pet the finger is on, so each one reacts once as the finger comes in. */
  const under = useSharedValue(-1);
  const last = useSharedValue({ x: 0, y: 0 });
  const lastTouch = useRef(0);

  useEffect(readyHome, []);

  const greet = (pet: number) => {
    lastTouch.current = Date.now();
    playCall(PETS[pet].name);
    if (Platform.OS !== 'web') void Haptics.selectionAsync();
  };

  const touch = (x: number, y: number, lean: number) => {
    'worklet';
    const { width, height } = size.get();
    const pet = petUnder(x / width, y / height);
    if (pet === under.get()) return;
    under.set(pet);
    if (pet < 0) return;
    poke.set(poked(poke.get(), pet, lean, false));
    scheduleOnRN(greet, pet);
  };

  /** A fast finger skips far between two reports, so look at the way it came too. */
  const slide = (x: number, y: number, lean: number) => {
    'worklet';
    const from = last.get();
    const steps = Math.ceil(Math.hypot(x - from.x, y - from.y) / (size.get().width * 0.04));
    for (let i = 1; i <= steps; i++) {
      touch(from.x + ((x - from.x) * i) / steps, from.y + ((y - from.y) * i) / steps, lean);
    }
    last.set({ x, y });
  };

  const pan = usePanGesture({
    // A touch counts at once. Only sideways swipes are taken, so the page still scrolls.
    activeOffsetX: [-6, 6],
    failOffsetY: [-14, 14],
    onBegin: (e) => {
      'worklet';
      under.set(-1);
      last.set({ x: e.x, y: e.y });
      touch(e.x, e.y, 0);
    },
    onUpdate: (e) => {
      'worklet';
      slide(e.x, e.y, Math.max(-1, Math.min(1, e.velocityX / 500)));
    },
  });

  // Now and then a pet giggles by itself, which shows that they can be played with.
  useFocusEffect(
    useCallback(() => {
      if (reduced) return;
      const timer = setInterval(() => {
        if (Date.now() - lastTouch.current < IDLE_MS) return;
        const pet = Math.floor(Math.random() * PETS.length);
        poke.set(poked(poke.get(), pet, 0, true));
      }, IDLE_MS);
      return () => clearInterval(timer);
    }, [reduced, poke]),
  );

  const greetAny = () => {
    const pet = Math.floor(Math.random() * PETS.length);
    poke.set(poked(poke.get(), pet, 0, false));
    greet(pet);
  };

  return (
    <GestureDetector gesture={pan}>
      <Animated.View
        accessible
        accessibilityRole="button"
        accessibilityLabel="Tickle a pet"
        onAccessibilityTap={greetAny}
        onLayout={({ nativeEvent: { layout } }) => size.set({ width: layout.width, height: layout.height })}
        style={[styles.scene, style]}>
        <View style={styles.pictures}>
          <Image source={GARDEN} style={StyleSheet.absoluteFill} accessible={false} />
          {PETS.map((spot, i) => (
            <GardenPet key={spot.name} spot={spot} index={i} poke={poke} reduced={reduced} />
          ))}
        </View>
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  scene: { width: '100%', aspectRatio: GARDEN_LAYOUT.aspect, userSelect: 'none', cursor: 'pointer' },
  /** Browsers would otherwise start dragging the pictures. */
  pictures: { ...StyleSheet.absoluteFill, pointerEvents: 'none' },
});

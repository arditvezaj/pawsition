import { Image } from 'expo-image';
import { StyleSheet } from 'react-native';
import Animated, {
  Easing,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

import { GARDEN_PETS, type GardenSpot } from '@/components/pictures';

/** Asks pets to react. A pet does when its count goes up, so a fast swipe can reach several at once. */
export type Poke = {
  counts: number[];
  /** Which way a swipe pushed it, from -1 to 1. */
  lean: number;
  /** Not touched by the player, so it only giggles a little. */
  quiet: boolean;
};

type Props = { spot: GardenSpot; index: number; poke: SharedValue<Poke>; reduced: boolean };

const UP = Easing.out(Easing.quad);
const DOWN = Easing.in(Easing.quad);
const SETTLE = { duration: 420, dampingRatio: 0.45 };
const CHEER_MS = 900;

// Kept out here and marked as worklets. Inside `dance`, React Compiler moves them out unmarked, and
// calling an unmarked function on the UI thread crashes the app on a phone.
const hopUp = () => {
  'worklet';
  return withTiming(0.18, { duration: 130, easing: UP });
};
const hopDown = () => {
  'worklet';
  return withTiming(0, { duration: 120, easing: DOWN });
};

/** One pet in the garden. A new poke carries on from wherever the last one had got to. */
export function GardenPet({ spot, index, poke, reduced }: Props) {
  /** Height off the ground and sideways push, as parts of the pet's own height. */
  const lift = useSharedValue(0);
  const push = useSharedValue(0);
  const tilt = useSharedValue(0);
  /** Above 1 is stretched tall, below 1 is squashed flat. */
  const stretch = useSharedValue(1);
  const cheer = useSharedValue(0);
  const turn = useSharedValue(index);

  const jump = (lean: number) => {
    'worklet';
    lift.set(
      withSequence(
        withTiming(0, { duration: 70 }),
        withTiming(0.36, { duration: 190, easing: UP }),
        withTiming(0, { duration: 170, easing: DOWN }),
        withTiming(0.07, { duration: 90, easing: UP }),
        withTiming(0, { duration: 90, easing: DOWN }),
      ),
    );
    stretch.set(
      withSequence(
        withTiming(0.84, { duration: 70 }),
        withTiming(1.1, { duration: 110 }),
        withTiming(1, { duration: 250 }),
        withTiming(0.86, { duration: 60 }),
        withSpring(1, SETTLE),
      ),
    );
    push.set(withSequence(withTiming(lean * 0.12, { duration: 260, easing: UP }), withSpring(0, SETTLE)));
    tilt.set(withSequence(withTiming(lean * 16, { duration: 240, easing: UP }), withSpring(0, SETTLE)));
  };

  const giggle = (size: number) => {
    'worklet';
    const side = (degrees: number) => withTiming(degrees * size, { duration: 75 });
    tilt.set(withSequence(side(9), side(-9), side(8), side(-7), side(5), side(-3), side(0)));
    stretch.set(
      withSequence(
        withTiming(1 - 0.08 * size, { duration: 110 }),
        withTiming(1.04, { duration: 120 }),
        withSpring(1, SETTLE),
      ),
    );
    lift.set(withTiming(0, { duration: 120 }));
    push.set(withTiming(0, { duration: 120 }));
  };

  const dance = () => {
    'worklet';
    lift.set(withSequence(hopUp(), hopDown(), hopUp(), hopDown(), hopUp(), hopDown()));
    tilt.set(
      withSequence(
        withTiming(-12, { duration: 200 }),
        withTiming(12, { duration: 250 }),
        withTiming(-10, { duration: 250 }),
        withSpring(0, SETTLE),
      ),
    );
    stretch.set(
      withSequence(
        withTiming(1.06, { duration: 130 }),
        withTiming(0.94, { duration: 120 }),
        withSpring(1, SETTLE),
      ),
    );
    push.set(withTiming(0, { duration: 120 }));
  };

  useAnimatedReaction(
    () => poke.get().counts[index],
    (count, before) => {
      if (before === null || count === before) return;
      const now = poke.get();
      if (now.quiet) return giggle(0.55);
      cheer.set(
        withSequence(withTiming(1, { duration: 0 }), withDelay(CHEER_MS, withTiming(0, { duration: 0 }))),
      );
      if (reduced) return;
      if (now.lean !== 0) return jump(now.lean);
      const move = turn.get() % 3;
      turn.set(turn.get() + 1);
      if (move === 0) jump(0);
      else if (move === 1) giggle(1);
      else dance();
    },
  );

  const { width, height } = { width: `${spot.width * 100}%`, height: `${spot.height * 100}%` } as const;
  const body = useAnimatedStyle(() => ({
    transform: [
      { translateX: `${push.get() * 100}%` },
      { translateY: `${-lift.get() * 100}%` },
      { rotate: `${tilt.get()}deg` },
      { scaleX: 2 - stretch.get() },
      { scaleY: stretch.get() },
    ],
  }));
  const calm = useAnimatedStyle(() => ({ opacity: cheer.get() > 0.5 ? 0 : 1 }));
  const happy = useAnimatedStyle(() => ({ opacity: cheer.get() > 0.5 ? 1 : 0 }));
  const pictures = GARDEN_PETS[spot.name];

  return (
    <Animated.View
      style={[styles.pet, { left: `${spot.left * 100}%`, top: `${spot.top * 100}%`, width, height }, body]}>
      <Animated.View style={[StyleSheet.absoluteFill, calm]}>
        <Image source={pictures.calm} style={StyleSheet.absoluteFill} accessible={false} />
      </Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, happy]}>
        <Image source={pictures.happy} style={StyleSheet.absoluteFill} accessible={false} />
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  /** Squashes and tilts from the feet, so they stay on the ground. */
  pet: { position: 'absolute', transformOrigin: '50% 100%' },
});

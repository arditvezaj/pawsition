import { StyleSheet, Text, View } from 'react-native';
import Animated, { type CSSAnimationKeyframes, type CSSAnimationProperties } from 'react-native-reanimated';

import { Icon } from '@/components/icon';
import { EASE_OUT } from '@/motion';
import { board, font } from '@/theme';

const STARS = 8;
const DELAY = 260;
const PILL = 230;

const ring = {
  '0%': { opacity: 0, transform: [{ scale: 0.5 }] },
  '15%': { opacity: 0.9, transform: [{ scale: 0.8 }] },
  '100%': { opacity: 0, transform: [{ scale: 2.1 }] },
};
const words = {
  '0%': { opacity: 0, transform: [{ translateY: 14 }, { scale: 0.6 }] },
  '14%': { opacity: 1, transform: [{ translateY: -4 }, { scale: 1.08 }] },
  '22%': { opacity: 1, transform: [{ translateY: -4 }, { scale: 1 }] },
  '80%': { opacity: 1, transform: [{ translateY: -10 }, { scale: 1 }] },
  '100%': { opacity: 0, transform: [{ translateY: -26 }, { scale: 0.96 }] },
};
const fade = { '0%': { opacity: 0 }, '12%': { opacity: 1 }, '85%': { opacity: 1 }, '100%': { opacity: 0 } };
const flights = Array.from({ length: STARS }, (_, i) => {
  const angle = (i / STARS) * Math.PI * 2 + 0.3;
  const [x, y] = [Math.cos(angle), Math.sin(angle)];
  return {
    '0%': { opacity: 0, transform: [{ translateX: 0 }, { translateY: 0 }, { scale: 0.3 }] },
    '20%': { opacity: 1, transform: [{ translateX: x * 24 }, { translateY: y * 24 }, { scale: 1 }] },
    '65%': { opacity: 1, transform: [{ translateX: x * 50 }, { translateY: y * 50 }, { scale: 1.1 }] },
    '100%': { opacity: 0, transform: [{ translateX: x * 58 }, { translateY: y * 58 + 14 }, { scale: 0.5 }] },
  };
});

type Props = { text: string; x: number; y: number; size: number; boardWidth: number; reduced: boolean };

/** Stars, a ring and a few kind words over the square where a pet was just found. */
export function Cheer({ text, x, y, size, boardWidth, reduced }: Props) {
  const left = Math.min(Math.max(x + size / 2 - PILL / 2, 0), boardWidth - PILL);
  // On the top row there is no room above, so the words go below the pet.
  const top = y >= size * 0.8 ? y - 42 : y + size + 6;
  return (
    <View style={styles.layer} aria-hidden>
      {!reduced && (
        <View style={[styles.spot, { left: x, top: y, width: size, height: size }]}>
          <Animated.View style={[styles.ring, { borderRadius: size / 2 }, play(ring, 620)]} />
          {flights.map((flight, i) => (
            <Animated.View key={i} style={[styles.star, play(flight, 950)]}>
              <Icon name="star" size={20} />
            </Animated.View>
          ))}
        </View>
      )}
      <Animated.View style={[styles.words, { left, top }, play(reduced ? fade : words, 1900)]}>
        <View style={styles.pill}>
          <Text style={styles.text}>{text}</Text>
        </View>
      </Animated.View>
    </View>
  );
}

const play = (animationName: CSSAnimationKeyframes, animationDuration: number): CSSAnimationProperties => ({
  animationName,
  animationDuration,
  animationDelay: DELAY,
  animationTimingFunction: EASE_OUT,
  animationFillMode: 'both',
});

const styles = StyleSheet.create({
  layer: { ...StyleSheet.absoluteFill, pointerEvents: 'none', zIndex: 2 },
  spot: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  ring: { ...StyleSheet.absoluteFill, borderWidth: 5, borderColor: '#FFFFFF' },
  star: { position: 'absolute' },
  words: { position: 'absolute', width: PILL, alignItems: 'center' },
  pill: { backgroundColor: board.ink, borderRadius: 20, paddingHorizontal: 16, paddingVertical: 6 },
  text: { fontFamily: font.bold, fontSize: 19, lineHeight: 26, color: '#FFFFFF' },
});

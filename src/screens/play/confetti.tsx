import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { EASE_OUT } from '@/motion';
import { board } from '@/theme';

const PIECES = 44;

/** Little garden squares burst from the board once, then fade. */
const pieces = Array.from({ length: PIECES }, (_, i) => {
  // Steps of the golden angle spread the pieces evenly without looking regular.
  const angle = i * 2.4;
  const reach = 90 + ((i * 53) % 130);
  const x = Math.cos(angle) * reach;
  const y = Math.sin(angle) * reach;
  const spin = (i % 2 ? 1 : -1) * (120 + ((i * 37) % 160));
  return {
    size: 9 + (i % 3) * 3,
    color: board.gardens[i % board.gardens.length],
    duration: 1300 + ((i * 71) % 400),
    motion: {
      '0%': { opacity: 0, transform: [{ translateX: 0 }, { translateY: 0 }, { rotate: '0deg' }] },
      '8%': {
        opacity: 1,
        transform: [{ translateX: x * 0.2 }, { translateY: y * 0.2 }, { rotate: `${spin * 0.1}deg` }],
      },
      '60%': {
        opacity: 1,
        transform: [{ translateX: x * 0.95 }, { translateY: y + 10 }, { rotate: `${spin * 0.7}deg` }],
      },
      '100%': {
        opacity: 0,
        transform: [{ translateX: x }, { translateY: y + 70 }, { rotate: `${spin}deg` }],
      },
    },
  };
});

export function Confetti() {
  return (
    <View style={styles.layer} aria-hidden>
      {pieces.map(({ size, color, duration, motion }, i) => (
        <Animated.View
          key={i}
          style={[
            styles.piece,
            { width: size, height: size, borderRadius: size * 0.25, backgroundColor: color },
            {
              animationName: motion,
              animationDuration: duration,
              animationDelay: 620,
              animationTimingFunction: EASE_OUT,
              animationFillMode: 'both',
            },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  layer: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    pointerEvents: 'none',
  },
  piece: { position: 'absolute' },
});

import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import Svg, { Path, Rect } from 'react-native-svg';

import type { Puzzle } from '@/game/puzzle';
import { EASE_OUT, rise } from '@/motion';
import { board } from '@/theme';

import { gardenShape } from './garden-shape';

const GAP = 2;
const EDGE = 4;

/** The raised garden beds. Each is one rounded shape with a darker side and a faint tile per square. */
export const Gardens = memo(function Gardens({
  puzzle,
  size,
  reduced,
}: {
  puzzle: Puzzle;
  size: number;
  reduced: boolean;
}) {
  const { size: n, regions, colors } = puzzle;
  const side = size * n;
  return (
    <View style={styles.layer}>
      {colors.map((color, garden) => {
        const shape = gardenShape(regions, n, garden, size, GAP, size * 0.22);
        return (
          <Animated.View
            key={garden}
            style={[
              styles.layer,
              !reduced && {
                animationName: rise,
                animationDuration: 420,
                animationDelay: garden * 45,
                animationTimingFunction: EASE_OUT,
                animationFillMode: 'backwards',
              },
            ]}>
            <Svg width={side} height={side}>
              <Path d={shape} fill={board.edges[color]} />
              <Path d={shape} fill={board.gardens[color]} transform={`translate(0 ${-EDGE + GAP})`} />
              {regions.map(
                (g, i) =>
                  g === garden && (
                    <Rect
                      key={i}
                      x={(i % n) * size + size * 0.09}
                      y={Math.floor(i / n) * size + size * 0.09 - EDGE / 2}
                      width={size * 0.82}
                      height={size * 0.82}
                      rx={size * 0.2}
                      fill="#FFFFFF"
                      opacity={0.2}
                    />
                  ),
              )}
            </Svg>
          </Animated.View>
        );
      })}
    </View>
  );
});

const styles = StyleSheet.create({ layer: { ...StyleSheet.absoluteFill, pointerEvents: 'none' } });

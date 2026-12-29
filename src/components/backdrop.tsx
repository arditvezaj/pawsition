import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, G, LinearGradient, Rect, Stop } from 'react-native-svg';

import { useTheme } from '@/theme';

const CLOUDS = [
  { x: 40, y: 120, scale: 1 },
  { x: 290, y: 70, scale: 0.75 },
  { x: 330, y: 330, scale: 1.1 },
];

/** The sky behind every screen. */
export function Backdrop() {
  const theme = useTheme();
  return (
    <View style={styles.sky} aria-hidden>
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={theme.skyTop} />
            <Stop offset="0.6" stopColor={theme.sky} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#sky)" />
        {CLOUDS.map(({ x, y, scale }) => (
          <G key={x} transform={`translate(${x} ${y}) scale(${scale})`} fill={theme.cloud} opacity={0.55}>
            <Circle cx={-34} cy={8} r={20} />
            <Circle cx={-8} cy={-6} r={28} />
            <Circle cx={24} cy={2} r={23} />
            <Circle cx={48} cy={12} r={15} />
            <Rect x={-50} y={6} width={108} height={22} rx={11} />
          </G>
        ))}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({ sky: { ...StyleSheet.absoluteFill, pointerEvents: 'none' } });

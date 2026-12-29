import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { pressMotion } from '@/motion';
import { playSound, type SoundName } from '@/sound';
import { font, space, tints, useTheme, type Tint } from '@/theme';

import { Icon } from './icon';
import type { IconName } from './pictures';

type Props = {
  icon: IconName;
  label: string;
  tint: Tint;
  onPress: () => void;
  disabled?: boolean;
  /** Looks used up, but can still be pressed. */
  faded?: boolean;
  /** Read aloud in place of the label. */
  spoken?: string;
  /** What the button sounds like. Null when what it does makes its own sound. */
  sound?: SoundName | null;
  compact?: boolean;
};

const EDGE = 5;

/** A big 3D icon on a raised tile, with its name underneath. Pressing pushes the tile down. */
export function IconButton({
  icon,
  label,
  tint,
  onPress,
  disabled = false,
  faded = false,
  spoken,
  sound = 'button',
  compact = false,
}: Props) {
  const theme = useTheme();
  const [pressed, setPressed] = useState(false);
  const [top, edge] = tints[tint];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={spoken ?? label}
      disabled={disabled}
      onPress={() => {
        if (sound) playSound(sound);
        onPress();
      }}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      pressRetentionOffset={16}
      style={[styles.button, { opacity: disabled ? 0.45 : faded ? 0.65 : 1 }]}>
      <View style={[styles.edge, { backgroundColor: edge }]}>
        <Animated.View
          style={[
            styles.tile,
            compact && styles.compact,
            pressMotion,
            { backgroundColor: top, transform: [{ translateY: pressed ? EDGE - 1 : 0 }] },
          ]}>
          <Icon name={icon} size={compact ? 54 : 70} />
        </Animated.View>
      </View>
      <Text numberOfLines={1} style={[styles.label, { color: theme.ink }]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { flex: 1, maxWidth: 150, gap: space.xs },
  edge: { borderRadius: 24, paddingBottom: EDGE },
  tile: { height: 84, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  compact: { height: 62 },
  label: { fontFamily: font.bold, fontSize: 16, lineHeight: 22, textAlign: 'center' },
});

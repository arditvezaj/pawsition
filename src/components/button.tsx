import { useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import Animated, { cubicBezier } from 'react-native-reanimated';

import { font, space, useTheme } from '@/theme';

const pressMotion = {
  transitionProperty: 'transform',
  transitionDuration: 120,
  transitionTimingFunction: cubicBezier(0.23, 1, 0.32, 1),
} as const;

type Props = {
  label: string;
  onPress: () => void;
  kind?: 'solid' | 'plain';
  disabled?: boolean;
  grow?: boolean;
};

export function Button({ label, onPress, kind = 'plain', disabled = false, grow = false }: Props) {
  const theme = useTheme();
  const [pressed, setPressed] = useState(false);
  const solid = kind === 'solid';
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      pressRetentionOffset={16}
      style={grow && styles.grow}>
      <Animated.View
        style={[
          styles.button,
          pressMotion,
          {
            backgroundColor: solid ? theme.action : theme.card,
            borderColor: solid ? theme.action : theme.line,
            opacity: disabled ? 0.45 : 1,
            transform: [{ scale: pressed ? 0.97 : 1 }],
          },
        ]}>
        <Text style={[styles.label, { color: solid ? theme.onAction : theme.ink }]}>{label}</Text>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  grow: { flex: 1 },
  button: {
    minHeight: 48,
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    borderRadius: 14,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { fontFamily: font.bold, fontSize: 17, lineHeight: 24, textAlign: 'center' },
});

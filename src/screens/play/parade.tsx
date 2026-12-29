import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { PETS } from '@/components/pictures';
import type { PetName } from '@/game/names';
import { jump } from '@/motion';

/** Everyone who came home, jumping for joy one after another. */
export function Parade({ pets, width, reduced }: { pets: PetName[]; width: number; reduced: boolean }) {
  // Figures have empty space at their sides, so they may overlap a little.
  const size = Math.min(92, (width / pets.length) * 1.35);
  const overlap = Math.max(0, (size * pets.length - width) / (pets.length - 1));
  return (
    <View style={styles.row} aria-hidden>
      {pets.map((pet, i) => (
        <Animated.View
          key={pet}
          style={[
            { marginLeft: i === 0 ? 0 : -overlap },
            !reduced && {
              animationName: jump,
              animationDuration: 900,
              animationDelay: 300 + i * 110,
              animationIterationCount: 4,
              animationTimingFunction: 'ease-in-out',
            },
          ]}>
          <Image source={PETS[pet].figure} style={{ width: size, height: size }} accessible={false} />
        </Animated.View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({ row: { flexDirection: 'row', justifyContent: 'center' } });

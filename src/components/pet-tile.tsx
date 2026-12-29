import { View } from 'react-native';

import { colorOf, type PetName } from '@/game/names';
import { board } from '@/theme';

import { Pet } from './pet';

/** A pet on a square of its own garden colour. */
export function PetTile({ name, size }: { name: PetName; size: number }) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.25,
        backgroundColor: board.gardens[colorOf(name)],
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      <Pet name={name} size={size * 0.8} />
    </View>
  );
}

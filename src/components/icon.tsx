import { Image } from 'expo-image';

import { ICONS, type IconName } from './pictures';

/** A 3D icon. Always decoration: the text next to it says what it means. */
export function Icon({ name, size }: { name: IconName; size: number }) {
  return <Image source={ICONS[name]} style={{ width: size, height: size }} accessible={false} />;
}

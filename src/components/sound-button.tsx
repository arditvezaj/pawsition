import { useSoundOn } from '@/sound';

import { RoundButton } from './round-button';

export function SoundButton() {
  const [on, toggle] = useSoundOn();
  return (
    <RoundButton
      icon={on ? 'soundOn' : 'soundOff'}
      label={on ? 'Turn sound off' : 'Turn sound on'}
      sound={null}
      onPress={toggle}
    />
  );
}

import { Redirect, Stack, router, useLocalSearchParams } from 'expo-router';
import { useMemo } from 'react';

import { findEntry } from '@/game/catalog';
import { Play } from '@/screens/play';

export default function PlayRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const entry = useMemo(() => findEntry(id), [id]);
  if (!entry) return <Redirect href="/" />;

  const { title, puzzle, next } = entry;
  const goHome = () => (router.canGoBack() ? router.back() : router.replace('/'));
  return (
    <>
      <Stack.Screen options={{ title }} />
      <Play
        key={id}
        id={id}
        puzzle={puzzle}
        keep={!id.startsWith('surprise-')}
        nextLabel={next ? (id.startsWith('surprise-') ? 'Another one' : 'Next level') : 'All puzzles'}
        onNext={() => (next ? router.replace(`/play/${next}`) : goHome())}
      />
    </>
  );
}

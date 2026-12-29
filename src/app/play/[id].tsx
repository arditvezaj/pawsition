import { Redirect, Stack, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo } from 'react';

import { findEntry, prepare } from '@/game/catalog';
import { Play } from '@/screens/play';
import { loadSolved } from '@/storage';

export default function PlayRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const entry = useMemo(() => findEntry(id, loadSolved()), [id]);
  const upcoming = entry?.next;
  useEffect(() => (upcoming ? prepare(upcoming) : undefined), [upcoming]);
  if (!entry) return <Redirect href="/" />;

  const { title, puzzle, next } = entry;
  const goHome = () => (router.canGoBack() ? router.back() : router.replace('/'));
  return (
    <>
      <Stack.Screen options={{ title }} />
      <Play
        key={id}
        title={title}
        onHome={goHome}
        id={id}
        puzzle={puzzle}
        keep={!id.startsWith('surprise-')}
        nextLabel={next ? (id.startsWith('surprise-') ? 'Another one' : 'Next level') : 'Home'}
        onNext={() => (next ? router.replace(`/play/${next}`) : goHome())}
      />
    </>
  );
}

import { Baloo2_500Medium, Baloo2_700Bold, useFonts } from '@expo-google-fonts/baloo-2';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { font, useTheme } from '@/theme';

SplashScreen.preventAutoHideAsync();

/** Keeps the home screen underneath when a puzzle is opened directly. */
export const unstable_settings = { anchor: 'index' };

export default function RootLayout() {
  const theme = useTheme();
  const [loaded, error] = useFonts({ Baloo2_500Medium, Baloo2_700Bold });
  const ready = loaded || error !== null;

  useEffect(() => {
    if (ready) SplashScreen.hide();
  }, [ready]);

  if (!ready) return null;
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <StatusBar style="auto" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: theme.lawn },
          headerTintColor: theme.ink,
          headerTitleStyle: { fontFamily: font.bold, fontSize: 20 },
          headerShadowVisible: false,
          headerBackButtonDisplayMode: 'minimal',
          contentStyle: { backgroundColor: theme.lawn },
        }}>
        <Stack.Screen name="index" options={{ headerShown: false, title: 'Pawsition' }} />
        <Stack.Screen name="play/[id]" />
      </Stack>
    </GestureHandlerRootView>
  );
}

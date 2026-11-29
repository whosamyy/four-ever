import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useColorScheme } from 'react-native';

import BrandSplash from '@/features/booth/brand-splash';
import { BoothSessionProvider } from '@/features/booth/session';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <BoothSessionProvider>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="booth-setup" />
          <Stack.Screen name="booth" />
          <Stack.Screen name="preview" />
          <Stack.Screen name="editor" />
          <Stack.Screen name="memory/[id]" />
        </Stack>
        <BrandSplash />
      </BoothSessionProvider>
    </ThemeProvider>
  );
}

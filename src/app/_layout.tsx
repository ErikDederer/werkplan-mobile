import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useColorScheme } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ToastProvider } from '@/components/toast-provider';
import { RoleProvider } from '@/state/role-context';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <SafeAreaProvider>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <RoleProvider>
          <ToastProvider>
            <Stack>
              <Stack.Screen name="index" options={{ headerShown: false }} />
              <Stack.Screen name="(mechanic)" options={{ headerShown: false }} />
              <Stack.Screen name="(meister)" options={{ headerShown: false }} />
              <Stack.Screen name="job/[id]" options={{ title: 'Auftrag' }} />
              <Stack.Screen
                name="settings"
                options={{ title: 'Einstellungen', presentation: 'modal' }}
              />
            </Stack>
          </ToastProvider>
        </RoleProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

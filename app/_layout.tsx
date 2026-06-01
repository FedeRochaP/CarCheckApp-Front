import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { useNotifications } from '@/hooks/use-notifications';
import { ToastProvider } from '@/hooks/use-toast';

export const unstable_settings = {
  anchor: '(tabs)',
};

function NotificationsInitializer() {
  useNotifications();
  return null;
}

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <ToastProvider>
        <NotificationsInitializer />
        <Stack screenOptions={{ animation: 'slide_from_right' }}>
          <Stack.Screen name="login" options={{ headerShown: false }} />
          <Stack.Screen name="register" options={{ headerShown: false }} />
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="car/new" options={{ headerShown: false }} />
          <Stack.Screen name="car/[id]" options={{ headerShown: false }} />
          <Stack.Screen name="service/new" options={{ headerShown: false, presentation: 'modal' }} />
          <Stack.Screen name="service/[id]" options={{ headerShown: false, presentation: 'modal' }} />
        </Stack>
        <StatusBar style="auto" />
      </ToastProvider>
    </ThemeProvider>
  );
}

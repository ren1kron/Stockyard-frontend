import { DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';
import { Provider } from 'react-redux';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { StateBlock } from '@/src/components/StateBlock';
import { useAppBootstrap } from '@/src/hooks/useAppBootstrap';
import { store } from '@/src/store';

export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <RootStack />
      </SafeAreaProvider>
    </Provider>
  );
}

function RootStack() {
  const ready = useAppBootstrap();
  if (!ready) {
    return <StateBlock title="Запускаем терминал" loading />;
  }

  return (
    <ThemeProvider value={DefaultTheme}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="auth" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="instrument/[ticker]" options={{ headerShown: true, title: 'Инструмент' }} />
      </Stack>
      <StatusBar style="dark" />
    </ThemeProvider>
  );
}

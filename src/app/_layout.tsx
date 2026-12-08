import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { THEME } from '../lib/types';

export default function RootLayout() {
  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: THEME.bg },
          animation: 'slide_from_right',
        }}
      />
    </>
  );
}

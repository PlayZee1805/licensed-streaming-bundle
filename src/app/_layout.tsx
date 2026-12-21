import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

import { PlanDataProvider } from '../context/PlanDataContext';

export default function RootLayout() {
  return (
    <PlanDataProvider>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#0B0B0D' } }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="add-plan" options={{ presentation: 'modal' }} />
      </Stack>
    </PlanDataProvider>
  );
}

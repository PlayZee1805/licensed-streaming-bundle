import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';
import { ActivityIndicator, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import AuthScreen from '../components/AuthScreen';
import { PlanDataProvider, usePlanData } from '../context/PlanDataContext';

const loadingStyles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#0B0B0D', alignItems: 'center', justifyContent: 'center' },
});

function AppNavigator() {
  const { cloudConfigured, session, authLoading } = usePlanData();

  if (cloudConfigured && authLoading) {
    return (
      <SafeAreaView style={loadingStyles.safeArea}>
        <StatusBar style="light" />
        <ActivityIndicator color="#D5F56B" />
      </SafeAreaView>
    );
  }

  if (cloudConfigured && !session) {
    return (
      <>
        <StatusBar style="light" />
        <AuthScreen />
      </>
    );
  }

  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#0B0B0D' } }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="add-plan" options={{ presentation: 'modal' }} />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <PlanDataProvider>
      <AppNavigator />
    </PlanDataProvider>
  );
}

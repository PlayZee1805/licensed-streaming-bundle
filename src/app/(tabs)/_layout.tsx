import { Tabs } from 'expo-router';
import { Text, TextStyle } from 'react-native';

const colors = {
  background: '#0B0B0D',
  muted: '#77777F',
  accent: '#D5F56B',
};

function TabGlyph({ symbol, color }: { symbol: string; color: TextStyle['color'] }) {
  return <Text style={{ color, fontSize: 19, lineHeight: 22 }}>{symbol}</Text>;
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: {
          backgroundColor: colors.background,
          borderTopColor: '#242428',
          height: 83,
          paddingTop: 9,
          paddingBottom: 22,
        },
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '600',
          letterSpacing: 0.3,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Discover',
          tabBarIcon: ({ color }) => <TabGlyph symbol="⌂" color={color} />,
        }}
      />
      <Tabs.Screen
        name="plan"
        options={{
          title: 'My plan',
          tabBarIcon: ({ color }) => <TabGlyph symbol="◈" color={color} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color }) => <TabGlyph symbol="○" color={color} />,
        }}
      />
    </Tabs>
  );
}

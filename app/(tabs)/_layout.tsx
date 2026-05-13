import { Redirect, Tabs } from 'expo-router';
import { BriefcaseBusiness, ChartNoAxesCombined, ReceiptText } from 'lucide-react-native';

import { useAppSelector } from '@/src/store/hooks';
import { palette } from '@/src/utils/colors';

export default function TabLayout() {
  const authenticated = useAppSelector((state) => state.auth.status === 'authenticated');

  if (!authenticated) {
    return <Redirect href="/auth" />;
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: true,
        headerTitleStyle: { color: palette.text, fontWeight: '800' },
        tabBarActiveTintColor: palette.primary,
        tabBarInactiveTintColor: palette.muted,
        tabBarStyle: { borderTopColor: palette.border },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Портфель',
          tabBarIcon: ({ color }) => <BriefcaseBusiness size={22} color={color} />,
        }}
      />
      <Tabs.Screen
        name="markets"
        options={{
          title: 'Рынок',
          tabBarIcon: ({ color }) => <ChartNoAxesCombined size={22} color={color} />,
        }}
      />
      <Tabs.Screen
        name="orders"
        options={{
          title: 'Ордера',
          tabBarIcon: ({ color }) => <ReceiptText size={22} color={color} />,
        }}
      />
    </Tabs>
  );
}

import { Redirect, Tabs } from 'expo-router';
import { useAppSelector } from '../../src/redux/hooks';
import { selectIsAuth } from '../../src/redux/slices/authSlice';

export default function TabsLayout() {
  const isAuth = useAppSelector(selectIsAuth);

  if (!isAuth) {
    return <Redirect href="/(auth)/login" />;
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Dashboard' }} />
      <Tabs.Screen name="cases/[id]" options={{ title: 'Case' }} />
      <Tabs.Screen name="tasks" options={{ title: 'Tasks' }} />
      <Tabs.Screen name="settings" options={{ title: 'Settings' }} />
    </Tabs>
  );
}

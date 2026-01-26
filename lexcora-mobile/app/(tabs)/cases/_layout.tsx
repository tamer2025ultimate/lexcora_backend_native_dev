import { Stack } from 'expo-router';

export default function CasesStackLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" options={{ title: 'Cases List' }} />
      <Stack.Screen name="[id]" options={{ title: 'Case Details', headerShown: true }} />
    </Stack>
  );
}

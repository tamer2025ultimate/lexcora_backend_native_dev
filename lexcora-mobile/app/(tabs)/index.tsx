import { View } from 'react-native';
import { Text } from 'react-native-paper';

export default function DashboardScreen() {
  return (
    <View style={{ flex: 1, padding: 16 }}>
      <Text variant="headlineSmall">Dashboard</Text>
      <Text variant="bodyMedium">
        Wire dashboard widgets here. Use FlashList-driven cards to mirror the web panels.
      </Text>
    </View>
  );
}

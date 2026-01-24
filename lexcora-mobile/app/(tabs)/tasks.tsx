import { View } from 'react-native';
import { Text } from 'react-native-paper';

export default function TasksScreen() {
  return (
    <View style={{ flex: 1, padding: 16 }}>
      <Text variant="headlineSmall">Tasks</Text>
      <Text variant="bodyMedium">
        Use MobileDataTable with task endpoints to mirror the web task list and filters.
      </Text>
    </View>
  );
}

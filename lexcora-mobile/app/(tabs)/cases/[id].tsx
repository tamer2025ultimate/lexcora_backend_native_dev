import { View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Text } from 'react-native-paper';

export default function CaseDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  return (
    <View style={{ flex: 1, padding: 16 }}>
      <Text variant="headlineSmall">Case #{id}</Text>
      <Text variant="bodyMedium">
        Fetch case details via MobileDataTable helpers or dedicated queries.
      </Text>
    </View>
  );
}

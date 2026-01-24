import { View } from 'react-native';
import { Text } from 'react-native-paper';

export default function SettingsScreen() {
  return (
    <View style={{ flex: 1, padding: 16 }}>
      <Text variant="headlineSmall">Settings</Text>
      <Text variant="bodyMedium">
        Hook up profile, language, and notification preferences from the web parity screens.
      </Text>
    </View>
  );
}

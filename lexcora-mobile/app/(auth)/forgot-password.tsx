import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, Text, TextInput } from 'react-native-paper';

export default function ForgotPasswordScreen() {
  const router = useRouter();

  return (
    <View style={{ flex: 1, padding: 24, justifyContent: 'center', gap: 16 }}>
      <Text variant="headlineSmall">Reset password</Text>
      <TextInput label="Work email" keyboardType="email-address" autoCapitalize="none" />
      <Text variant="bodySmall">
        This is a placeholder screen. Wire this up to the backend password reset endpoint when ready.
      </Text>
      <Button mode="contained" onPress={() => router.back()}>
        Send reset link
      </Button>
    </View>
  );
}

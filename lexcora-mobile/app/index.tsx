import { SafeAreaView, Text } from 'react-native';

// Minimal diagnostics screen to verify the root route renders
// without Redux, navigation guards, or styling dependencies.
export default function Index() {
  return (
    <SafeAreaView style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <Text>Diagnostics: root route rendered.</Text>
    </SafeAreaView>
  );
}

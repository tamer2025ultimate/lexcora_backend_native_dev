import AsyncStorage from '@react-native-async-storage/async-storage';
import { useMemo } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, Text } from 'react-native-paper';
import { useAppDispatch, useAppSelector } from '../../src/redux/hooks';
import { logoutAsync, selectUser } from '../../src/redux/slices/authSlice';

const PRIMARY_HEX = '#3E63DD';

export default function DashboardScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectUser);

  const displayName = useMemo(
    () => user?.name || user?.username || user?.email || 'User',
    [user]
  );

  const handleLogout = async () => {
    try {
      await dispatch(logoutAsync()).unwrap();
    } finally {
      await AsyncStorage.multiRemove(['authToken', 'persist:lexcora-root']);
      router.replace('/(auth)/login');
    }
  };

  return (
    <View style={{ flex: 1, padding: 20, justifyContent: 'center', gap: 16 }}>
      <View
        style={{
          backgroundColor: '#0e1529',
          padding: 20,
          borderRadius: 16,
        }}
      >
        <Text
          variant='headlineMedium'
          style={{ color: 'white', fontWeight: '700' }}
        >
          Welcome {displayName}
        </Text>
        <Text variant='bodyMedium' style={{ color: '#cbd5e1', marginTop: 8 }}>
          This is your Lexcora mobile dashboard. Hook widgets here.
        </Text>
      </View>

      <Button
        mode='contained'
        onPress={handleLogout}
        buttonColor={PRIMARY_HEX}
        textColor='white'
        contentStyle={{ paddingVertical: 8 }}
        style={{ borderRadius: 12 }}
      >
        Logout
      </Button>
    </View>
  );
}

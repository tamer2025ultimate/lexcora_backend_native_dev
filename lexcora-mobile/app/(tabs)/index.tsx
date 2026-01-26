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
    <View className="flex-1 bg-[#0e1529] px-5 py-6">
      <View className="flex-1 justify-center gap-5">
        <View className="rounded-3xl bg-white/98 p-6 shadow-2xl shadow-[#0b1224]/40 border border-[#d7def5]">
          <Text
            variant="headlineMedium"
            style={{ color: '#0b1224', fontWeight: '800', letterSpacing: -0.5 }}
          >
            Welcome {displayName}
          </Text>
          <Text variant="bodyMedium" style={{ color: '#334155', marginTop: 8 }}>
            Your Lexcora overview will appear here. Mirror web widgets and KPIs.
          </Text>
        </View>

        <Button
          mode="contained"
          onPress={handleLogout}
          buttonColor={PRIMARY_HEX}
          textColor="white"
          contentStyle={{ paddingVertical: 10, borderRadius: 14 }}
          style={{ borderRadius: 14, elevation: 0 }}
          uppercase={false}
        >
          Logout
        </Button>
      </View>
    </View>
  );
}

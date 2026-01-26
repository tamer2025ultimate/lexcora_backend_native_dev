import 'react-native-gesture-handler';
import 'react-native-reanimated';
import { useEffect } from 'react';
import {
  Stack,
  useRootNavigationState,
  useRouter,
  useSegments,
} from 'expo-router';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { PaperProvider } from 'react-native-paper';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useAppSelector } from '../src/redux/hooks';
import { selectIsAuth } from '../src/redux/slices/authSlice';
import { persistor, store } from '../src/redux/store';
import { bootstrapAuth } from '../src/api/nativeAxios';

function RootNavigator() {
  const router = useRouter();
  const segments = useSegments();
  const navigationState = useRootNavigationState();
  const isAuth = useAppSelector(selectIsAuth);
  const bypassGuard = process.env.EXPO_PUBLIC_ROUTE_DIAG === '1';

  useEffect(() => {
    bootstrapAuth();
  }, []);

  useEffect(() => {
    if (bypassGuard) return;
    if (!navigationState?.key) return;

    const inAuthGroup = segments[0] === '(auth)';

    if (!isAuth && !inAuthGroup) {
      router.replace('/(auth)/login');
    } else if (isAuth && inAuthGroup) {
      router.replace('/(tabs)/index');
    }
  }, [bypassGuard, isAuth, navigationState?.key, router, segments]);

  return <Stack screenOptions={{ headerShown: false }} />;
}

export default function RootLayout() {
  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <PaperProvider>
          <GestureHandlerRootView style={{ flex: 1 }}>
            <RootNavigator />
          </GestureHandlerRootView>
        </PaperProvider>
      </PersistGate>
    </Provider>
  );
}

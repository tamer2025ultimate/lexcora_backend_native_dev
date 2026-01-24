import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { PaperProvider } from 'react-native-paper';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { persistor, store } from '../src/redux/store';
import { bootstrapAuth } from '../src/api/nativeAxios';

export default function RootLayout() {
  useEffect(() => {
    bootstrapAuth();
  }, []);

  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <PaperProvider>
          <GestureHandlerRootView style={{ flex: 1 }}>
            <Stack screenOptions={{ headerShown: false }} />
          </GestureHandlerRootView>
        </PaperProvider>
      </PersistGate>
    </Provider>
  );
}

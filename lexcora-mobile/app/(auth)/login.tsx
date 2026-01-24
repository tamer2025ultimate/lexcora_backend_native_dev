import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { Redirect, useRouter } from 'expo-router';
import { Button, Text, TextInput } from 'react-native-paper';
import { useAppDispatch, useAppSelector } from '../../src/redux/hooks';
import {
  clearError,
  loginAsync,
  selectAuthError,
  selectAuthLoading,
  selectIsAuth,
} from '../../src/redux/slices/authSlice';

export default function LoginScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const isAuth = useAppSelector(selectIsAuth);
  const loading = useAppSelector(selectAuthLoading);
  const error = useAppSelector(selectAuthError);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    return () => {
      dispatch(clearError());
    };
  }, [dispatch]);

  useEffect(() => {
    if (isAuth) {
      router.replace('/(tabs)');
    }
  }, [isAuth, router]);

  if (isAuth) {
    return <Redirect href="/(tabs)" />;
  }

  const onLogin = () => {
    dispatch(loginAsync({ username, password }));
  };

  return (
    <View style={{ flex: 1, padding: 24, justifyContent: 'center', gap: 16 }}>
      <Text variant="headlineMedium">Welcome back</Text>
      <TextInput
        label="Username"
        value={username}
        onChangeText={setUsername}
        autoCapitalize="none"
      />
      <TextInput
        label="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />
      {error ? (
        <Text style={{ color: 'red' }}>{error}</Text>
      ) : null}
      <Button
        mode="contained"
        onPress={onLogin}
        loading={loading}
        disabled={loading}
      >
        Login
      </Button>
      <Button
        mode="text"
        onPress={() => router.push('/(auth)/forgot-password')}
        disabled={loading}
      >
        Forgot password?
      </Button>
    </View>
  );
}

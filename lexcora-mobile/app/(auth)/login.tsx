import { useEffect, useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
  View,
} from 'react-native';
import { Redirect, useRouter } from 'expo-router';
import {
  Button,
  HelperText,
  Snackbar,
  Text,
  TextInput,
} from 'react-native-paper';
import { useAppDispatch, useAppSelector } from '../../src/redux/hooks';
import {
  clearError,
  loginAsync,
  selectAuthError,
  selectAuthLoading,
  selectIsAuth,
} from '../../src/redux/slices/authSlice';

const PRIMARY_HEX = '#3E63DD';

export default function LoginScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const isAuth = useAppSelector(selectIsAuth);
  const loading = useAppSelector(selectAuthLoading);
  const error = useAppSelector(selectAuthError);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [snackbarVisible, setSnackbarVisible] = useState(false);

  const emailTrimmed = useMemo(() => email.trim(), [email]);

  useEffect(() => {
    return () => {
      dispatch(clearError());
    };
  }, [dispatch]);

  useEffect(() => {
    if (error) {
      setSnackbarVisible(true);
    }
  }, [error]);

  useEffect(() => {
    if (isAuth) {
      router.replace('/(tabs)/index');
    }
  }, [isAuth, router]);

  if (isAuth) {
    return <Redirect href="/(tabs)/index" />;
  }

  const onLogin = async () => {
    setSnackbarVisible(false);
    try {
      await dispatch(
        loginAsync({ email: emailTrimmed, password })
      ).unwrap();
      router.replace('/(tabs)/index');
    } catch {
      setSnackbarVisible(true);
    }
  };

  const disableLogin = loading || !emailTrimmed || !password;

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      <KeyboardAvoidingView
        className="flex-1 bg-[#0e1529]"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View className="flex-1 justify-center px-6 py-10">
          <View className="rounded-3xl bg-white/95 p-6 shadow-lg">
            <View className="mb-6 rounded-2xl bg-[#e6eaf8] p-4">
              <Text
                variant="headlineMedium"
                style={{ color: '#0b1224', fontWeight: '700' }}
              >
                Welcome back
              </Text>
              <Text
                variant="bodyMedium"
                style={{ color: '#334155', marginTop: 4 }}
              >
                Sign in to continue to Lexcora.
              </Text>
            </View>

            <View className="gap-4">
              <TextInput
                label="Email"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
                mode="outlined"
                left={<TextInput.Icon icon="email-outline" />}
                returnKeyType="next"
                autoCorrect={false}
              />
              <TextInput
                label="Password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                mode="outlined"
                left={<TextInput.Icon icon="lock-outline" />}
                returnKeyType="done"
                onSubmitEditing={onLogin}
              />
              <HelperText type="info" visible>
                Use your Lexcora credentials (email + password).
              </HelperText>

              <Button
                mode="contained"
                onPress={onLogin}
                loading={loading}
                disabled={disableLogin}
                buttonColor={PRIMARY_HEX}
                contentStyle={{ paddingVertical: 8 }}
                style={{ borderRadius: 12 }}
              >
                Login
              </Button>

              <Button
                mode="text"
                onPress={() => router.push('/(auth)/forgot-password')}
                disabled={loading}
                textColor={PRIMARY_HEX}
              >
                Forgot password?
              </Button>
            </View>
          </View>
        </View>

        <Snackbar
          visible={snackbarVisible && !!error}
          onDismiss={() => setSnackbarVisible(false)}
          duration={4000}
          action={{
            label: 'Dismiss',
            onPress: () => setSnackbarVisible(false),
          }}
          style={{ backgroundColor: '#0f172a' }}
        >
          {error || 'Unable to login. Please try again.'}
        </Snackbar>
      </KeyboardAvoidingView>
    </TouchableWithoutFeedback>
  );
}

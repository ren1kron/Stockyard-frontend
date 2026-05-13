import { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';
import { LogIn, UserPlus } from 'lucide-react-native';

import { AppButton } from '@/src/components/AppButton';
import { AppText } from '@/src/components/AppText';
import { Card } from '@/src/components/Card';
import { Screen } from '@/src/components/Screen';
import { SegmentedControl } from '@/src/components/SegmentedControl';
import { TextField } from '@/src/components/TextField';
import { loginUser, registerUser } from '@/src/store/authSlice';
import { useAppDispatch, useAppSelector } from '@/src/store/hooks';

type Mode = 'login' | 'register';

export function AuthScreen() {
  const dispatch = useAppDispatch();
  const { status, error } = useAppSelector((state) => state.auth);
  const [mode, setMode] = useState<Mode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const loading = status === 'loading';
  const canSubmit = email.trim().length > 3 && password.length >= 6 && !loading;

  const submit = () => {
    const payload = { email: email.trim(), password };
    if (mode === 'login') {
      void dispatch(loginUser(payload));
    } else {
      void dispatch(registerUser(payload));
    }
  };

  return (
    <Screen>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.wrap}>
        <View style={styles.header}>
          <AppText variant="title">Stockyard</AppText>
          <AppText tone="muted">Терминал учебной брокерской платформы</AppText>
        </View>

        <Card>
          <SegmentedControl
            value={mode}
            onChange={setMode}
            options={[
              { value: 'login', label: 'Вход' },
              { value: 'register', label: 'Регистрация' },
            ]}
          />
          <TextField
            label="Почта"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            placeholder="trader@example.com"
          />
          <TextField
            label="Пароль"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            placeholder="минимум 6 символов"
          />
          {error ? (
            <AppText tone="danger" style={styles.error}>
              {error}
            </AppText>
          ) : null}
          <AppButton
            title={mode === 'login' ? 'Войти' : 'Создать счёт'}
            onPress={submit}
            disabled={!canSubmit}
            loading={loading}
            icon={mode === 'login' ? LogIn : UserPlus}
          />
        </Card>

        <Card>
          <AppText variant="subtitle">Подключение</AppText>
          <AppText tone="muted">
            Клиент работает только с живым Gateway API. По умолчанию Android emulator использует 10.0.2.2:8080,
            остальные платформы используют localhost:8080.
          </AppText>
        </Card>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 16,
  },
  header: {
    gap: 8,
    paddingTop: 24,
  },
  error: {
    backgroundColor: '#FFF3F0',
    borderColor: '#F3B8B0',
    borderRadius: 8,
    borderWidth: 1,
    padding: 10,
  },
});

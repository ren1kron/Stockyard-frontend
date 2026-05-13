import { Redirect } from 'expo-router';

import { AuthScreen } from '@/src/features/auth/AuthScreen';
import { useAppSelector } from '@/src/store/hooks';

export default function AuthRoute() {
  const authenticated = useAppSelector((state) => state.auth.status === 'authenticated');
  if (authenticated) {
    return <Redirect href="/(tabs)" />;
  }
  return <AuthScreen />;
}

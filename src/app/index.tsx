import { Redirect } from 'expo-router';

import { SessionErrorScreen, SessionLoadingScreen } from '@/components/contracthub/session-screens';
import { useAuth } from '@/lib/auth/auth-context';

export default function Index() {
  const { status, retrySession } = useAuth();

  if (status === 'loading') {
    return <SessionLoadingScreen />;
  }

  if (status === 'error') {
    return <SessionErrorScreen onRetry={() => void retrySession()} />;
  }

  if (status === 'authenticated') {
    return <Redirect href="/(tabs)/dashboard" />;
  }

  return <Redirect href="/(auth)/login" />;
}

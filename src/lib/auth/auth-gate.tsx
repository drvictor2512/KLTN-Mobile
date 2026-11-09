import { useEffect, type PropsWithChildren } from 'react';
import { useRouter, useSegments } from 'expo-router';

import { useAuth } from './auth-context';

/**
 * Keeps navigation in sync with the authentication state without relying on
 * per-route guard components (there is no mobile equivalent of
 * `KLTN_Web`'s `<ProtectedRoute />` / `<PublicOnlyRoute />`): if the session
 * expires while the user is inside the app, they are sent back to the login
 * screen; if a session becomes active while on an auth screen, the user is
 * sent to the dashboard.
 */
export function AuthGate({ children }: PropsWithChildren) {
  const { status } = useAuth();
  const segments = useSegments() as string[];
  const router = useRouter();

  useEffect(() => {
    if (status === 'loading') return;

    const rootSegment = segments[0] as string | undefined;
    const inAuthGroup = rootSegment === '(auth)';
    const inProtectedGroup = rootSegment === '(tabs)' || rootSegment === 'notifications' || rootSegment === 'ai-chat';

    if (status === 'authenticated' && inAuthGroup) {
      router.replace('/(tabs)/dashboard');
      return;
    }

    if (status !== 'authenticated' && inProtectedGroup) {
      router.replace('/(auth)/login');
    }
  }, [status, segments, router]);

  // Do not mount protected screens (and their API effects) before redirecting.
  if ((segments[0] === '(tabs)' || segments[0] === 'notifications' || segments[0] === 'ai-chat') && status !== 'authenticated') return null;

  return <>{children}</>;
}


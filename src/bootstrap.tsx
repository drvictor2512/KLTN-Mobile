import { useEffect, useState, type ComponentProps } from 'react';
import { ActivityIndicator, Platform, Pressable, Text, View } from 'react-native';
import { ExpoRoot } from 'expo-router';
import { Head } from 'expo-router/build/head';
import { App as WebRouterApp } from 'expo-router/build/qualified-entry';
import { getInitialURL } from 'expo-router/build/link/linking';
import { extractExpoPathFromURL } from 'expo-router/build/fork/extractPathFromURL';
import * as SplashScreen from 'expo-splash-screen';

// Keep the generated context in a separate module from entry registration for HMR.
const { ctx } = require('expo-router/_ctx') as {
  ctx: ComponentProps<typeof ExpoRoot>['context'];
};

type InitialLinkState =
  | { status: 'loading' }
  | { status: 'ready'; location: string }
  | { status: 'error' };

function NativeRouterApp() {
  const [initialLink, setInitialLink] = useState<InitialLinkState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;

    async function initialize() {
      try {
        // SDK 57 starts an initial-link promise during Router render. Resolve it
        // after this component commits, then give Router a synchronous location.
        const url = (await getInitialURL()) ?? '';
        let path = extractExpoPathFromURL([], url);
        // Native Router's path extractor drops URL fragments. Guest invitations
        // use the fragment for their token, so retain it in the initial location.
        const hashIndex = url.indexOf('#');
        if (hashIndex >= 0 && !path.includes('#')) {
          path += url.slice(hashIndex);
        }
        if (active) {
          setInitialLink({ status: 'ready', location: `/${path.replace(/^\//, '')}` });
        }
      } catch {
        if (active) {
          setInitialLink({ status: 'error' });
          void SplashScreen.hideAsync().catch(() => {});
        }
      }
    }

    void initialize();
    return () => {
      active = false;
    };
  }, [attempt]);

  if (initialLink.status === 'ready') {
    return (
      <Head.Provider>
        <ExpoRoot context={ctx} location={initialLink.location} />
      </Head.Provider>
    );
  }

  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 }}>
      {initialLink.status === 'error' ? (
        <>
          <Text>Không thể mở ứng dụng. Vui lòng thử lại.</Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              setInitialLink({ status: 'loading' });
              setAttempt((value) => value + 1);
            }}
          >
            <Text>Thử lại</Text>
          </Pressable>
        </>
      ) : (
        <ActivityIndicator />
      )}
    </View>
  );
}

export function App() {
  return Platform.OS === 'web' ? <WebRouterApp /> : <NativeRouterApp />;
}

// Metro runtime must load first to preserve web Fast Refresh.
import '@expo/metro-runtime';

import { renderRootComponent } from 'expo-router/build/renderRootComponent';
import { App } from './bootstrap';

renderRootComponent(App);

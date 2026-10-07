import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

const TOKEN_STORAGE_KEY = 'contracthub.auth.tokens';

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  accessTokenExpiresAt: string;
  refreshTokenExpiresAt: string;
}

function isTokenPair(value: unknown): value is TokenPair {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  return (
    typeof candidate.accessToken === 'string' &&
    candidate.accessToken.length > 0 &&
    typeof candidate.refreshToken === 'string' &&
    candidate.refreshToken.length > 0 &&
    typeof candidate.accessTokenExpiresAt === 'string' &&
    Number.isFinite(Date.parse(candidate.accessTokenExpiresAt)) &&
    typeof candidate.refreshTokenExpiresAt === 'string' &&
    Number.isFinite(Date.parse(candidate.refreshTokenExpiresAt))
  );
}


async function getRaw(key: string): Promise<string | null> {
  if (Platform.OS === 'web') {
    if (typeof window === 'undefined') return null;
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  try {
    return await SecureStore.getItemAsync(key);
  } catch {
    return null;
  }
}

async function setRaw(key: string, value: string): Promise<void> {
  if (Platform.OS === 'web') {
    try {
      window.localStorage.setItem(key, value);
    } catch {

    }
    return;
  }

  try {
    await SecureStore.setItemAsync(key, value);
  } catch {

  }
}

async function removeRaw(key: string): Promise<void> {
  if (Platform.OS === 'web') {
    try {
      window.localStorage.removeItem(key);
    } catch {
    }
    return;
  }

  try {
    await SecureStore.deleteItemAsync(key);
  } catch {
  }
}

async function read(): Promise<TokenPair | null> {
  const serializedTokens = await getRaw(TOKEN_STORAGE_KEY);

  if (!serializedTokens) {
    return null;
  }

  try {
    const tokens: unknown = JSON.parse(serializedTokens);

    if (!isTokenPair(tokens)) {
      await removeRaw(TOKEN_STORAGE_KEY);
      return null;
    }

    if (Date.parse(tokens.refreshTokenExpiresAt) <= Date.now()) {
      await removeRaw(TOKEN_STORAGE_KEY);
      return null;
    }

    return tokens;
  } catch {
    await removeRaw(TOKEN_STORAGE_KEY);
    return null;
  }
}

async function write(tokens: TokenPair): Promise<void> {
  await setRaw(TOKEN_STORAGE_KEY, JSON.stringify(tokens));
}

async function clear(): Promise<void> {
  await removeRaw(TOKEN_STORAGE_KEY);
}

export const tokenStorage = Object.freeze({
  read,
  write,
  clear,
});

import axios, {
  AxiosHeaders,
  type AxiosError,
  type InternalAxiosRequestConfig,
} from 'axios';

import { env } from './env';
import { ApiError, normalizeApiError } from './api-error';
import { emitSessionExpired } from './session-events';
import { tokenStorage, type TokenPair } from './token-storage';

interface RefreshResponse extends TokenPair {
  tokenType: 'Bearer';
}

interface RetriableRequestConfig extends InternalAxiosRequestConfig {
  hasRetriedAfterRefresh?: boolean;
}

const publicAuthPaths = new Set([
  '/auth/login',
  '/auth/register',
  '/auth/refresh',
]);

const refreshClient = axios.create({
  baseURL: env.apiBaseUrl,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
  timeout: 15_000,
});

export const apiClient = axios.create({
  baseURL: env.apiBaseUrl,
  headers: {
    Accept: 'application/json',
  },
  timeout: 15_000,
});

export const unauthenticatedApiClient = axios.create({
  baseURL: env.apiBaseUrl,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
  timeout: 15_000,
});

function removeJsonContentTypeForFormData(
  config: InternalAxiosRequestConfig,
): InternalAxiosRequestConfig {
  if (typeof FormData !== 'undefined' && config.data instanceof FormData) {
    config.headers = AxiosHeaders.from(config.headers);
    config.headers.delete('Content-Type');
  }

  return config;
}

let refreshRequest: Promise<TokenPair> | null = null;

async function notifySessionExpired(): Promise<void> {
  await tokenStorage.clear();
  emitSessionExpired();
}

function refreshTokens(): Promise<TokenPair> {
  if (refreshRequest) {
    return refreshRequest;
  }

  refreshRequest = (async () => {
    const currentTokens = await tokenStorage.read();

    if (!currentTokens) {
      await notifySessionExpired();
      throw normalizeApiError(new Error('No refresh token is available.'));
    }

    try {
      const { data } = await refreshClient.post<RefreshResponse>(
        '/auth/refresh',
        { refreshToken: currentTokens.refreshToken },
      );

      const nextTokens: TokenPair = {
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
        accessTokenExpiresAt: data.accessTokenExpiresAt,
        refreshTokenExpiresAt: data.refreshTokenExpiresAt,
      };

      // A logout or a new login may have happened while refresh was in flight.
      const latestTokens = await tokenStorage.read();
      if (latestTokens?.refreshToken !== currentTokens.refreshToken) {
        throw new ApiError('Phiên đăng nhập đã thay đổi. Vui lòng đăng nhập lại.', { status: 401 });
      }
      await tokenStorage.write(nextTokens);
      return nextTokens;
    } catch (error) {
      const latestTokens = await tokenStorage.read();
      if (latestTokens?.refreshToken === currentTokens.refreshToken) await notifySessionExpired();
      throw normalizeApiError(error);
    }
  })().finally(() => {
    refreshRequest = null;
  });

  return refreshRequest;
}

function isPublicAuthRequest(config: InternalAxiosRequestConfig): boolean {
  const requestPath = config.url?.split('?')[0];
  return requestPath ? publicAuthPaths.has(requestPath) : false;
}

apiClient.interceptors.request.use(async (config) => {
  if (isPublicAuthRequest(config)) return removeJsonContentTypeForFormData(config);
  const accessToken = (await tokenStorage.read())?.accessToken;
  if (!accessToken) {
    await notifySessionExpired();
    throw new ApiError('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.', { status: 401 });
  }

  if (accessToken) {
    config.headers = AxiosHeaders.from(config.headers);
    config.headers.set('Authorization', `Bearer ${accessToken}`);
  }

  return removeJsonContentTypeForFormData(config);
});

unauthenticatedApiClient.interceptors.request.use(
  removeJsonContentTypeForFormData,
);

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const config = error.config as RetriableRequestConfig | undefined;
    const shouldRefresh =
      error.response?.status === 401 &&
      config !== undefined &&
      !config.hasRetriedAfterRefresh &&
      !isPublicAuthRequest(config);

    if (!shouldRefresh) {
      return Promise.reject(normalizeApiError(error));
    }

    config.hasRetriedAfterRefresh = true;

    try {
      const currentTokens = await tokenStorage.read();
      const failedAuthorization = AxiosHeaders.from(config.headers).get('Authorization');
      // A late 401 from an older request can reuse the token already refreshed
      // by another request instead of rotating the refresh token a second time.
      const tokens = currentTokens && failedAuthorization !== `Bearer ${currentTokens.accessToken}`
        ? currentTokens
        : await refreshTokens();
      config.headers = AxiosHeaders.from(config.headers);
      config.headers.set('Authorization', `Bearer ${tokens.accessToken}`);
      return await apiClient(config);
    } catch (refreshError) {
      return Promise.reject(normalizeApiError(refreshError));
    }
  },
);

unauthenticatedApiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => Promise.reject(normalizeApiError(error)),
);


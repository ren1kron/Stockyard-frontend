import { AxiosError, create, InternalAxiosRequestConfig } from 'axios';

import { getApiBaseUrl } from './config';
import { normalizeApiError } from './errors';
import type { AuthTokens } from './types';

type RetryableConfig = InternalAxiosRequestConfig & { _stockyardRetried?: boolean };

let accessToken: string | null = null;
let refreshToken: string | null = null;
let refreshHandler: ((token: string) => Promise<AuthTokens>) | null = null;

export const apiClient = create({
  baseURL: getApiBaseUrl(),
  timeout: 8_000,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

export const publicClient = create({
  baseURL: getApiBaseUrl(),
  timeout: 8_000,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

export function setApiTokens(tokens: AuthTokens | null): void {
  accessToken = tokens?.accessToken ?? null;
  refreshToken = tokens?.refreshToken ?? null;
}

export function setRefreshHandler(handler: ((token: string) => Promise<AuthTokens>) | null): void {
  refreshHandler = handler;
}

apiClient.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const config = error.config as RetryableConfig | undefined;
    const currentRefreshToken = refreshToken;
    const currentRefreshHandler = refreshHandler;
    const shouldRefresh =
      error.response?.status === 401 &&
      config !== undefined &&
      !config._stockyardRetried &&
      !String(config.url ?? '').includes('/v1/auth/refresh') &&
      currentRefreshToken !== null &&
      currentRefreshHandler !== null;

    if (shouldRefresh && config) {
      config._stockyardRetried = true;
      try {
        const tokens = await currentRefreshHandler(currentRefreshToken);
        setApiTokens(tokens);
        config.headers.Authorization = `Bearer ${tokens.accessToken}`;
        return apiClient(config);
      } catch (refreshError) {
        throw normalizeApiError(refreshError);
      }
    }
    throw normalizeApiError(error);
  },
);

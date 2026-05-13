import { Platform } from 'react-native';

const DEFAULT_ANDROID_API = 'http://10.0.2.2:8080';
const DEFAULT_LOCAL_API = 'http://localhost:8080';

export function getApiBaseUrl(): string {
  const configured = process.env.EXPO_PUBLIC_API_BASE_URL?.trim();
  if (configured) {
    return configured.replace(/\/+$/, '');
  }
  return Platform.OS === 'android' ? DEFAULT_ANDROID_API : DEFAULT_LOCAL_API;
}

export function getWsBaseUrl(): string {
  const configured = process.env.EXPO_PUBLIC_WS_BASE_URL?.trim();
  if (configured) {
    return configured.replace(/\/+$/, '');
  }
  const restUrl = getApiBaseUrl();
  return restUrl.replace(/^https:/, 'wss:').replace(/^http:/, 'ws:');
}

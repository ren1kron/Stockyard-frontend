import * as SecureStore from 'expo-secure-store';

import type { AuthTokens } from '@/src/api/types';

const TOKEN_KEY = 'stockyard.tokens.v1';

export async function loadStoredTokens(): Promise<AuthTokens | null> {
  const raw = await safeRead();
  if (!raw) {
    return null;
  }
  try {
    const parsed = JSON.parse(raw) as AuthTokens;
    if (parsed.accessToken && parsed.refreshToken) {
      return parsed;
    }
  } catch {
    return null;
  }
  return null;
}

export async function saveStoredTokens(tokens: AuthTokens): Promise<void> {
  await safeWrite(JSON.stringify(tokens));
}

export async function clearStoredTokens(): Promise<void> {
  await safeDelete();
}

async function safeRead(): Promise<string | null> {
  try {
    return await SecureStore.getItemAsync(TOKEN_KEY);
  } catch {
    return typeof localStorage === 'undefined' ? null : localStorage.getItem(TOKEN_KEY);
  }
}

async function safeWrite(value: string): Promise<void> {
  try {
    await SecureStore.setItemAsync(TOKEN_KEY, value);
  } catch {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(TOKEN_KEY, value);
    }
  }
}

async function safeDelete(): Promise<void> {
  try {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
  } catch {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(TOKEN_KEY);
    }
  }
}

import { publicClient } from './client';
import type { AuthTokens, RegisterResponse } from './types';

export async function register(email: string, password: string): Promise<RegisterResponse> {
  const response = await publicClient.post<RegisterResponse>('/v1/auth/register', { email, password });
  return response.data;
}

export async function login(email: string, password: string): Promise<AuthTokens> {
  const response = await publicClient.post<AuthTokens>('/v1/auth/login', { email, password });
  return response.data;
}

export async function refreshTokens(refreshToken: string): Promise<AuthTokens> {
  const response = await publicClient.post<AuthTokens>('/v1/auth/refresh', { refreshToken });
  return response.data;
}

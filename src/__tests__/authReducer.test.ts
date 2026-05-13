import type { AuthTokens } from '@/src/api/types';
import { authReducer, tokensRefreshed, authExpired } from '@/src/store/authSlice';

const tokens: AuthTokens = {
  accessToken: 'access',
  refreshToken: 'refresh',
  expiresIn: 900,
};

describe('auth reducer', () => {
  it('stores refreshed tokens', () => {
    const state = authReducer(undefined, tokensRefreshed(tokens));
    expect(state.status).toBe('authenticated');
    expect(state.tokens).toEqual(tokens);
  });

  it('clears session after auth expiry', () => {
    const authenticated = authReducer(undefined, tokensRefreshed(tokens));
    const expired = authReducer(authenticated, authExpired());
    expect(expired.status).toBe('anonymous');
    expect(expired.tokens).toBeNull();
  });
});

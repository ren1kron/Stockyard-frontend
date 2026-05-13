import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';

import { login, register } from '@/src/api/auth';
import { apiErrorMessage } from '@/src/api/errors';
import type { AuthTokens } from '@/src/api/types';

import { clearStoredTokens, loadStoredTokens, saveStoredTokens } from './tokenStorage';

type AuthState = {
  tokens: AuthTokens | null;
  status: 'bootstrapping' | 'anonymous' | 'authenticated' | 'loading';
  error: string | null;
};

const initialState: AuthState = {
  tokens: null,
  status: 'bootstrapping',
  error: null,
};

export const bootstrapAuth = createAsyncThunk('auth/bootstrap', async () => loadStoredTokens());

export const loginUser = createAsyncThunk(
  'auth/login',
  async (payload: { email: string; password: string }, { rejectWithValue }) => {
    try {
      const tokens = await login(payload.email, payload.password);
      await saveStoredTokens(tokens);
      return tokens;
    } catch (error) {
      return rejectWithValue(apiErrorMessage(error));
    }
  },
);

export const registerUser = createAsyncThunk(
  'auth/register',
  async (payload: { email: string; password: string }, { rejectWithValue }) => {
    try {
      const response = await register(payload.email, payload.password);
      const tokens: AuthTokens = {
        accessToken: response.accessToken,
        refreshToken: response.refreshToken,
        expiresIn: response.expiresIn,
      };
      await saveStoredTokens(tokens);
      return tokens;
    } catch (error) {
      return rejectWithValue(apiErrorMessage(error));
    }
  },
);

export const logoutUser = createAsyncThunk('auth/logout', async () => {
  await clearStoredTokens();
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    tokensRefreshed(state, action: PayloadAction<AuthTokens>) {
      state.tokens = action.payload;
      state.status = 'authenticated';
      state.error = null;
    },
    authExpired(state) {
      state.tokens = null;
      state.status = 'anonymous';
      state.error = 'Сессия истекла. Войдите снова';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(bootstrapAuth.fulfilled, (state, action) => {
        state.tokens = action.payload;
        state.status = action.payload ? 'authenticated' : 'anonymous';
      })
      .addCase(bootstrapAuth.rejected, (state) => {
        state.tokens = null;
        state.status = 'anonymous';
      })
      .addCase(loginUser.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.tokens = action.payload;
        state.status = 'authenticated';
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.status = 'anonymous';
        state.error = String(action.payload ?? 'Не удалось войти');
      })
      .addCase(registerUser.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.tokens = action.payload;
        state.status = 'authenticated';
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.status = 'anonymous';
        state.error = String(action.payload ?? 'Не удалось зарегистрироваться');
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.tokens = null;
        state.status = 'anonymous';
        state.error = null;
      });
  },
});

export const { authExpired, tokensRefreshed } = authSlice.actions;
export const authReducer = authSlice.reducer;

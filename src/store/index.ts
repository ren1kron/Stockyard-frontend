import { combineReducers, configureStore } from '@reduxjs/toolkit';

import { setApiTokens, setRefreshHandler } from '@/src/api/client';
import { refreshTokens } from '@/src/api/auth';

import { authExpired, authReducer, tokensRefreshed } from './authSlice';
import { instrumentsReducer } from './instrumentsSlice';
import { ordersReducer } from './ordersSlice';
import { portfolioReducer } from './portfolioSlice';
import { quotesReducer } from './quotesSlice';
import { clearStoredTokens, saveStoredTokens } from './tokenStorage';

const rootReducer = combineReducers({
  auth: authReducer,
  instruments: instrumentsReducer,
  quotes: quotesReducer,
  portfolio: portfolioReducer,
  orders: ordersReducer,
});

export const store = configureStore({
  reducer: rootReducer,
});

store.subscribe(() => {
  setApiTokens(store.getState().auth.tokens);
});

setRefreshHandler(async (refreshToken) => {
  try {
    const tokens = await refreshTokens(refreshToken);
    store.dispatch(tokensRefreshed(tokens));
    await saveStoredTokens(tokens);
    return tokens;
  } catch (error) {
    store.dispatch(authExpired());
    await clearStoredTokens();
    throw error;
  }
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import { apiErrorMessage } from '@/src/api/errors';
import { getPortfolio } from '@/src/api/portfolio';
import type { PortfolioResponse } from '@/src/api/types';

type PortfolioState = {
  data: PortfolioResponse | null;
  status: 'idle' | 'loading' | 'ready' | 'failed';
  error: string | null;
};

const initialState: PortfolioState = {
  data: null,
  status: 'idle',
  error: null,
};

export const fetchPortfolio = createAsyncThunk('portfolio/fetch', async (_, { rejectWithValue }) => {
  try {
    return await getPortfolio();
  } catch (error) {
    return rejectWithValue(apiErrorMessage(error));
  }
});

const portfolioSlice = createSlice({
  name: 'portfolio',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchPortfolio.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchPortfolio.fulfilled, (state, action) => {
        state.data = action.payload;
        state.status = 'ready';
      })
      .addCase(fetchPortfolio.rejected, (state, action) => {
        state.status = 'failed';
        state.error = String(action.payload ?? 'Не удалось загрузить портфель');
      });
  },
});

export const portfolioReducer = portfolioSlice.reducer;

import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import { apiErrorMessage } from '@/src/api/errors';
import { listInstruments } from '@/src/api/instruments';
import type { InstrumentDto } from '@/src/api/types';

type InstrumentsState = {
  items: InstrumentDto[];
  status: 'idle' | 'loading' | 'ready' | 'failed';
  error: string | null;
};

const initialState: InstrumentsState = {
  items: [],
  status: 'idle',
  error: null,
};

export const fetchInstruments = createAsyncThunk('instruments/fetch', async (_, { rejectWithValue }) => {
  try {
    const response = await listInstruments();
    return response.items;
  } catch (error) {
    return rejectWithValue(apiErrorMessage(error));
  }
});

const instrumentsSlice = createSlice({
  name: 'instruments',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchInstruments.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchInstruments.fulfilled, (state, action) => {
        state.items = action.payload;
        state.status = 'ready';
      })
      .addCase(fetchInstruments.rejected, (state, action) => {
        state.status = 'failed';
        state.error = String(action.payload ?? 'Не удалось загрузить инструменты');
      });
  },
});

export const instrumentsReducer = instrumentsSlice.reducer;

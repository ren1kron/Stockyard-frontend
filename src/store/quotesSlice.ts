import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';

import { apiErrorMessage } from '@/src/api/errors';
import { getQuote, getQuoteHistory } from '@/src/api/quotes';
import type { CandleInterval, CandlesResponse, QuoteResponse, WsOutboundFrame } from '@/src/api/types';
import { historyRange } from '@/src/utils/time';

type QuoteState = {
  quotes: Record<string, QuoteResponse>;
  histories: Record<string, CandlesResponse>;
  quoteStatus: Record<string, 'loading' | 'ready' | 'failed'>;
  historyStatus: Record<string, 'loading' | 'ready' | 'failed'>;
  errors: Record<string, string | undefined>;
  wsStatus: 'idle' | 'connecting' | 'open' | 'closed' | 'failed';
  wsError: string | null;
};

const initialState: QuoteState = {
  quotes: {},
  histories: {},
  quoteStatus: {},
  historyStatus: {},
  errors: {},
  wsStatus: 'idle',
  wsError: null,
};

export const fetchQuote = createAsyncThunk('quotes/fetchOne', async (ticker: string, { rejectWithValue }) => {
  try {
    return await getQuote(ticker);
  } catch (error) {
    return rejectWithValue({ ticker, message: apiErrorMessage(error) });
  }
});

export const fetchHistory = createAsyncThunk(
  'quotes/fetchHistory',
  async (payload: { ticker: string; interval: CandleInterval }, { rejectWithValue }) => {
    try {
      const { from, to } = historyRange(payload.interval);
      return await getQuoteHistory(payload.ticker, from, to, payload.interval);
    } catch (error) {
      return rejectWithValue({ ticker: payload.ticker, message: apiErrorMessage(error) });
    }
  },
);

const quotesSlice = createSlice({
  name: 'quotes',
  initialState,
  reducers: {
    quoteFrameReceived(state, action: PayloadAction<Extract<WsOutboundFrame, { type: 'quote' }>>) {
      const frame = action.payload;
      state.quotes[frame.ticker] = {
        ticker: frame.ticker,
        bidCents: frame.bidCents,
        askCents: frame.askCents,
        lastCents: frame.lastCents,
        ts: frame.ts,
      };
      state.quoteStatus[frame.ticker] = 'ready';
    },
    wsStatusChanged(state, action: PayloadAction<QuoteState['wsStatus']>) {
      state.wsStatus = action.payload;
      if (action.payload === 'open') {
        state.wsError = null;
      }
    },
    wsErrorReceived(state, action: PayloadAction<string>) {
      state.wsStatus = 'failed';
      state.wsError = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchQuote.pending, (state, action) => {
        state.quoteStatus[action.meta.arg] = 'loading';
        state.errors[action.meta.arg] = undefined;
      })
      .addCase(fetchQuote.fulfilled, (state, action) => {
        state.quotes[action.payload.ticker] = action.payload;
        state.quoteStatus[action.payload.ticker] = 'ready';
      })
      .addCase(fetchQuote.rejected, (state, action) => {
        const payload = action.payload as { ticker: string; message: string } | undefined;
        if (payload) {
          state.quoteStatus[payload.ticker] = 'failed';
          state.errors[payload.ticker] = payload.message;
        }
      })
      .addCase(fetchHistory.pending, (state, action) => {
        state.historyStatus[action.meta.arg.ticker] = 'loading';
      })
      .addCase(fetchHistory.fulfilled, (state, action) => {
        state.histories[action.payload.ticker] = action.payload;
        state.historyStatus[action.payload.ticker] = 'ready';
      })
      .addCase(fetchHistory.rejected, (state, action) => {
        const payload = action.payload as { ticker: string; message: string } | undefined;
        if (payload) {
          state.historyStatus[payload.ticker] = 'failed';
          state.errors[payload.ticker] = payload.message;
        }
      });
  },
});

export const { quoteFrameReceived, wsErrorReceived, wsStatusChanged } = quotesSlice.actions;
export const quotesReducer = quotesSlice.reducer;

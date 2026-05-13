import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';

import { apiErrorMessage } from '@/src/api/errors';
import { listOrders, placeOrder } from '@/src/api/orders';
import type { OrderDto, OrderSide, OrderStatus } from '@/src/api/types';
import { createIdempotencyKey } from '@/src/utils/ids';
import { buildPlaceOrderRequest } from '@/src/utils/orderRequest';

type OrdersState = {
  items: OrderDto[];
  nextCursor: string | null;
  filter: OrderStatus | null;
  status: 'idle' | 'loading' | 'ready' | 'failed';
  placing: boolean;
  error: string | null;
};

const initialState: OrdersState = {
  items: [],
  nextCursor: null,
  filter: null,
  status: 'idle',
  placing: false,
  error: null,
};

export const fetchOrders = createAsyncThunk(
  'orders/fetch',
  async (payload: { status: OrderStatus | null; cursor?: string | null }, { rejectWithValue }) => {
    try {
      return await listOrders(payload.status, 50, payload.cursor);
    } catch (error) {
      return rejectWithValue(apiErrorMessage(error));
    }
  },
);

export const submitOrder = createAsyncThunk(
  'orders/submit',
  async (payload: { ticker: string; side: OrderSide; qty: number }, { rejectWithValue }) => {
    try {
      const body = buildPlaceOrderRequest(payload.ticker, payload.side, payload.qty);
      return await placeOrder(body, createIdempotencyKey());
    } catch (error) {
      return rejectWithValue(apiErrorMessage(error));
    }
  },
);

const ordersSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    orderFilterChanged(state, action: PayloadAction<OrderStatus | null>) {
      state.filter = action.payload;
      state.items = [];
      state.nextCursor = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchOrders.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchOrders.fulfilled, (state, action) => {
        state.items = action.meta.arg.cursor ? [...state.items, ...action.payload.items] : action.payload.items;
        state.nextCursor = action.payload.nextCursor;
        state.status = 'ready';
      })
      .addCase(fetchOrders.rejected, (state, action) => {
        state.status = 'failed';
        state.error = String(action.payload ?? 'Не удалось загрузить ордера');
      })
      .addCase(submitOrder.pending, (state) => {
        state.placing = true;
        state.error = null;
      })
      .addCase(submitOrder.fulfilled, (state, action) => {
        state.placing = false;
        state.items = [action.payload, ...state.items.filter((item) => item.orderId !== action.payload.orderId)];
      })
      .addCase(submitOrder.rejected, (state, action) => {
        state.placing = false;
        state.error = String(action.payload ?? 'Не удалось выставить ордер');
      });
  },
});

export const { orderFilterChanged } = ordersSlice.actions;
export const ordersReducer = ordersSlice.reducer;

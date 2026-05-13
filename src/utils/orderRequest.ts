import type { OrderSide, PlaceOrderRequest } from '@/src/api/types';

export function buildPlaceOrderRequest(ticker: string, side: OrderSide, qty: number): PlaceOrderRequest {
  return {
    ticker: ticker.trim().toUpperCase(),
    side,
    qty: Math.trunc(qty),
  };
}

import { apiClient } from './client';
import type { ListOrdersResponse, OrderDto, OrderStatus, PlaceOrderRequest } from './types';

export async function placeOrder(body: PlaceOrderRequest, idempotencyKey: string): Promise<OrderDto> {
  const response = await apiClient.post<OrderDto>('/v1/orders', body, {
    headers: {
      'Idempotency-Key': idempotencyKey,
    },
  });
  return response.data;
}

export async function listOrders(
  status: OrderStatus | null,
  limit: number,
  cursor?: string | null,
): Promise<ListOrdersResponse> {
  const response = await apiClient.get<ListOrdersResponse>('/v1/orders', {
    params: {
      status: status ?? undefined,
      limit,
      cursor: cursor ?? undefined,
    },
  });
  return response.data;
}

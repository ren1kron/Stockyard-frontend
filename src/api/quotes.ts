import { apiClient } from './client';
import type { CandleInterval, CandlesResponse, QuoteResponse } from './types';

export async function getQuote(ticker: string): Promise<QuoteResponse> {
  const response = await apiClient.get<QuoteResponse>(`/v1/quotes/${encodeURIComponent(ticker)}`);
  return response.data;
}

export async function getQuoteHistory(
  ticker: string,
  from: string,
  to: string,
  interval: CandleInterval,
): Promise<CandlesResponse> {
  const response = await apiClient.get<CandlesResponse>(`/v1/quotes/${encodeURIComponent(ticker)}/history`, {
    params: { from, to, interval },
  });
  return response.data;
}

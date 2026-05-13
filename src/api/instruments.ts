import { apiClient } from './client';
import type { InstrumentsResponse } from './types';

export async function listInstruments(): Promise<InstrumentsResponse> {
  const response = await apiClient.get<InstrumentsResponse>('/v1/instruments');
  return response.data;
}

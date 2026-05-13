import { apiClient } from './client';
import type { PortfolioResponse } from './types';

export async function getPortfolio(): Promise<PortfolioResponse> {
  const response = await apiClient.get<PortfolioResponse>('/v1/portfolio');
  return response.data;
}

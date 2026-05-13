import { AxiosError, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios';

import { normalizeApiError, StockyardApiError } from '@/src/api/errors';

describe('API error normalization', () => {
  it('keeps StockyardApiError details', () => {
    const error = new StockyardApiError('INSUFFICIENT_FUNDS', 'not enough', 422, { requiredCents: 10 });
    expect(normalizeApiError(error)).toBe(error);
  });

  it('extracts gateway error envelope from axios errors', () => {
    const response = {
      status: 422,
      statusText: 'Unprocessable Entity',
      headers: {},
      config: {} as InternalAxiosRequestConfig,
      data: {
        error: {
          code: 'NO_QUOTE_AVAILABLE',
          message: 'no quote',
        },
      },
    } satisfies AxiosResponse;
    const error = new AxiosError('failed', 'ERR_BAD_REQUEST', response.config, undefined, response);
    const normalized = normalizeApiError(error);
    expect(normalized.code).toBe('NO_QUOTE_AVAILABLE');
    expect(normalized.status).toBe(422);
    expect(normalized.message).toBe('no quote');
  });
});

import { AxiosError, isAxiosError } from 'axios';

import type { ApiErrorBody, ApiErrorCode } from './types';

export class StockyardApiError extends Error {
  code: ApiErrorCode;
  status?: number;
  details?: Record<string, number | string | boolean | null>;

  constructor(
    code: ApiErrorCode,
    message: string,
    status?: number,
    details?: Record<string, number | string | boolean | null>,
  ) {
    super(message);
    this.name = 'StockyardApiError';
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

function isApiErrorBody(value: unknown): value is ApiErrorBody {
  if (typeof value !== 'object' || value === null || !('error' in value)) {
    return false;
  }
  const error = (value as { error?: unknown }).error;
  return typeof error === 'object' && error !== null && 'code' in error && 'message' in error;
}

export function normalizeApiError(error: unknown): StockyardApiError {
  if (error instanceof StockyardApiError) {
    return error;
  }
  if (isAxiosError(error)) {
    return fromAxiosError(error);
  }
  if (error instanceof Error) {
    return new StockyardApiError('CLIENT_ERROR', error.message);
  }
  return new StockyardApiError('CLIENT_ERROR', 'Не удалось выполнить запрос');
}

function fromAxiosError(error: AxiosError): StockyardApiError {
  const status = error.response?.status;
  const data = error.response?.data;
  if (isApiErrorBody(data)) {
    return new StockyardApiError(data.error.code, data.error.message, status, data.error.details);
  }
  if (error.code === 'ECONNABORTED') {
    return new StockyardApiError('NETWORK_TIMEOUT', 'Сервер не ответил вовремя', status);
  }
  return new StockyardApiError('NETWORK_ERROR', 'Не удалось подключиться к Stockyard Gateway', status);
}

export function apiErrorMessage(error: unknown): string {
  const normalized = normalizeApiError(error);
  switch (normalized.code) {
    case 'INVALID_CREDENTIALS':
      return 'Неверная почта или пароль';
    case 'EMAIL_TAKEN':
      return 'Пользователь с такой почтой уже зарегистрирован';
    case 'UNAUTHORIZED':
    case 'INVALID_REFRESH_TOKEN':
      return 'Сессия истекла. Войдите снова';
    case 'INSUFFICIENT_FUNDS':
      return 'Недостаточно денег для покупки';
    case 'INSUFFICIENT_POSITION':
      return 'Недостаточно бумаг для продажи';
    case 'NO_QUOTE_AVAILABLE':
      return 'Котировка временно недоступна';
    case 'STORAGE_UNAVAILABLE':
      return 'Бэкенд временно недоступен';
    default:
      return normalized.message || 'Неизвестная ошибка';
  }
}

export type AuthTokens = {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
};

export type RegisterResponse = AuthTokens & {
  userId: string;
};

export type BalanceDto = {
  amountCents: number;
  currency: string;
};

export type PositionDto = {
  ticker: string;
  qty: number;
  avgPriceCents: number;
  currentPriceCents: number | null;
  unrealizedPnlCents: number | null;
};

export type PortfolioResponse = {
  balance: BalanceDto;
  positions: PositionDto[];
};

export type InstrumentDto = {
  ticker: string;
  name: string;
  type: string;
  lotSize: number;
};

export type InstrumentsResponse = {
  items: InstrumentDto[];
};

export type QuoteResponse = {
  ticker: string;
  bidCents: number;
  askCents: number;
  lastCents: number;
  ts: string;
};

export type CandleDto = {
  ts: string;
  openCents: number;
  highCents: number;
  lowCents: number;
  closeCents: number;
  volume: number;
};

export type CandlesResponse = {
  ticker: string;
  interval: CandleInterval;
  candles: CandleDto[];
};

export type CandleInterval = '1m' | '1h';

export type OrderSide = 'BUY' | 'SELL';

export type OrderStatus = 'EXECUTED' | 'REJECTED';

export type OrderDto = {
  orderId: string;
  status: OrderStatus;
  ticker: string;
  side: OrderSide;
  qty: number;
  priceCents: number | null;
  createdAt: string;
  executedAt: string | null;
};

export type ListOrdersResponse = {
  items: OrderDto[];
  nextCursor: string | null;
};

export type PlaceOrderRequest = {
  ticker: string;
  side: OrderSide;
  qty: number;
};

export type ApiErrorCode =
  | 'BAD_REQUEST'
  | 'UNAUTHORIZED'
  | 'INVALID_CREDENTIALS'
  | 'INVALID_REFRESH_TOKEN'
  | 'EMAIL_TAKEN'
  | 'IDEMPOTENCY_CONFLICT'
  | 'INVALID_TICKER'
  | 'INSTRUMENT_NOT_FOUND'
  | 'INVALID_QUANTITY'
  | 'INSUFFICIENT_FUNDS'
  | 'INSUFFICIENT_POSITION'
  | 'NO_QUOTE_AVAILABLE'
  | 'INVALID_INTERVAL'
  | 'INVALID_TIME_RANGE'
  | 'STORAGE_UNAVAILABLE'
  | 'INTERNAL_ERROR'
  | 'NOT_FOUND'
  | string;

export type ApiErrorBody = {
  error: {
    code: ApiErrorCode;
    message: string;
    details?: Record<string, number | string | boolean | null>;
  };
};

export type WsInboundFrame =
  | { action: 'subscribe'; tickers: string[] }
  | { action: 'unsubscribe'; tickers: string[] }
  | { action: 'ping' };

export type WsOutboundFrame =
  | ({
      type: 'quote';
      ticker: string;
      ts: string;
      tsNs: number;
      bidCents: number;
      askCents: number;
      lastCents: number;
      volume: number;
    })
  | { type: 'subscribed'; tickers: string[] }
  | { type: 'unsubscribed'; tickers: string[] }
  | { type: 'pong' }
  | { type: 'error'; code: string; message: string };

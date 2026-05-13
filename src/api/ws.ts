import type { WsInboundFrame, WsOutboundFrame } from './types';

export function encodeWsFrame(frame: WsInboundFrame): string {
  return JSON.stringify(frame);
}

export function decodeWsFrame(raw: string): WsOutboundFrame | null {
  try {
    const value = JSON.parse(raw) as unknown;
    if (!isWsOutboundFrame(value)) {
      return null;
    }
    return value;
  } catch {
    return null;
  }
}

function isWsOutboundFrame(value: unknown): value is WsOutboundFrame {
  if (typeof value !== 'object' || value === null || !('type' in value)) {
    return false;
  }
  const frame = value as { type?: unknown; tickers?: unknown; ticker?: unknown };
  if (frame.type === 'quote') {
    return typeof frame.ticker === 'string';
  }
  if (frame.type === 'subscribed' || frame.type === 'unsubscribed') {
    return Array.isArray(frame.tickers);
  }
  return frame.type === 'pong' || frame.type === 'error';
}

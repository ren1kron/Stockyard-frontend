import { useEffect, useMemo, useRef } from 'react';

import { getWsBaseUrl } from '@/src/api/config';
import { decodeWsFrame, encodeWsFrame } from '@/src/api/ws';
import { quoteFrameReceived, wsErrorReceived, wsStatusChanged } from '@/src/store/quotesSlice';

import { useAppDispatch, useAppSelector } from '../store/hooks';

type Timer = ReturnType<typeof setTimeout>;

export function useQuoteSocket(tickers: string[], enabled = true): void {
  const dispatch = useAppDispatch();
  const token = useAppSelector((state) => state.auth.tokens?.accessToken ?? null);
  const socketRef = useRef<WebSocket | null>(null);
  const reconnectRef = useRef<Timer | null>(null);
  const normalizedTickers = useMemo(
    () => Array.from(new Set(tickers.map((ticker) => ticker.trim().toUpperCase()).filter(Boolean))).slice(0, 100),
    [tickers],
  );
  const tickerKey = normalizedTickers.join(',');

  useEffect(() => {
    if (!enabled || !token || normalizedTickers.length === 0) {
      return undefined;
    }

    let closedByHook = false;
    let reconnectAttempt = 0;

    const connect = () => {
      dispatch(wsStatusChanged('connecting'));
      const url = `${getWsBaseUrl()}/v1/ws/quotes?token=${encodeURIComponent(token)}`;
      const socket = new WebSocket(url);
      socketRef.current = socket;

      socket.onopen = () => {
        reconnectAttempt = 0;
        dispatch(wsStatusChanged('open'));
        socket.send(encodeWsFrame({ action: 'subscribe', tickers: normalizedTickers }));
        socket.send(encodeWsFrame({ action: 'ping' }));
      };

      socket.onmessage = (event) => {
        if (typeof event.data !== 'string') {
          return;
        }
        const frame = decodeWsFrame(event.data);
        if (!frame) {
          return;
        }
        if (frame.type === 'quote') {
          dispatch(quoteFrameReceived(frame));
        } else if (frame.type === 'error') {
          dispatch(wsErrorReceived(frame.message));
        }
      };

      socket.onerror = () => {
        dispatch(wsErrorReceived('Соединение с потоком котировок потеряно'));
      };

      socket.onclose = () => {
        socketRef.current = null;
        if (closedByHook) {
          dispatch(wsStatusChanged('closed'));
          return;
        }
        reconnectAttempt += 1;
        const delayMs = Math.min(10_000, 500 * 2 ** reconnectAttempt);
        reconnectRef.current = setTimeout(connect, delayMs);
      };
    };

    connect();

    return () => {
      closedByHook = true;
      if (reconnectRef.current) {
        clearTimeout(reconnectRef.current);
      }
      const socket = socketRef.current;
      if (socket?.readyState === WebSocket.OPEN) {
        socket.send(encodeWsFrame({ action: 'unsubscribe', tickers: normalizedTickers }));
      }
      socket?.close();
      socketRef.current = null;
    };
  }, [dispatch, enabled, normalizedTickers, tickerKey, token]);
}

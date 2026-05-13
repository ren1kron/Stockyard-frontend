import { decodeWsFrame, encodeWsFrame } from '@/src/api/ws';

describe('WS frames', () => {
  it('encodes subscribe frame', () => {
    expect(encodeWsFrame({ action: 'subscribe', tickers: ['SBER'] })).toBe(
      JSON.stringify({ action: 'subscribe', tickers: ['SBER'] }),
    );
  });

  it('decodes quote frames and rejects malformed input', () => {
    const quote = decodeWsFrame(
      JSON.stringify({
        type: 'quote',
        ticker: 'SBER',
        ts: '2026-05-09T12:34:56.789Z',
        tsNs: 1746789296789012345,
        bidCents: 28550,
        askCents: 28570,
        lastCents: 28560,
        volume: 12345,
      }),
    );
    expect(quote?.type).toBe('quote');
    expect(decodeWsFrame('{')).toBeNull();
    expect(decodeWsFrame(JSON.stringify({ type: 'quote' }))).toBeNull();
  });
});

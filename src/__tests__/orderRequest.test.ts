import { buildPlaceOrderRequest } from '@/src/utils/orderRequest';

describe('order request builder', () => {
  it('normalizes ticker and truncates quantity', () => {
    expect(buildPlaceOrderRequest(' sber ', 'BUY', 10.9)).toEqual({
      ticker: 'SBER',
      side: 'BUY',
      qty: 10,
    });
  });
});

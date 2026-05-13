import { formatMoneyCents, formatSignedMoneyCents, moneyTone } from '@/src/utils/money';

describe('money formatting', () => {
  it('formats integer cents without floating point math', () => {
    expect(formatMoneyCents(99714300)).toBe('997 143,00 ₽');
    expect(formatMoneyCents(28570)).toBe('285,70 ₽');
    expect(formatMoneyCents(-420)).toBe('-4,20 ₽');
  });

  it('formats signed values and tones', () => {
    expect(formatSignedMoneyCents(420)).toBe('+4,20 ₽');
    expect(formatSignedMoneyCents(0)).toBe('0,00 ₽');
    expect(moneyTone(1)).toBe('positive');
    expect(moneyTone(-1)).toBe('negative');
    expect(moneyTone(0)).toBe('neutral');
  });
});

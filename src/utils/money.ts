export function formatMoneyCents(amountCents: number | null | undefined): string {
  if (amountCents === null || amountCents === undefined) {
    return '—';
  }
  const sign = amountCents < 0 ? '-' : '';
  const absolute = Math.abs(Math.trunc(amountCents));
  const rubles = Math.floor(absolute / 100).toLocaleString('ru-RU').replace(/[\u00A0\u202F]/g, ' ');
  const kopecks = String(absolute % 100).padStart(2, '0');
  return `${sign}${rubles},${kopecks} ₽`;
}

export function formatSignedMoneyCents(amountCents: number | null | undefined): string {
  if (amountCents === null || amountCents === undefined) {
    return '—';
  }
  const prefix = amountCents > 0 ? '+' : '';
  return `${prefix}${formatMoneyCents(amountCents)}`;
}

export function formatPriceCents(amountCents: number | null | undefined): string {
  return formatMoneyCents(amountCents);
}

export function moneyTone(amountCents: number | null | undefined): 'positive' | 'negative' | 'neutral' {
  if (!amountCents) {
    return 'neutral';
  }
  return amountCents > 0 ? 'positive' : 'negative';
}

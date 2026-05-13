export function formatDateTime(value: string | null | undefined): string {
  if (!value) {
    return '—';
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return new Intl.DateTimeFormat('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function historyRange(interval: '1m' | '1h'): { from: string; to: string } {
  const to = new Date();
  const from = new Date(to);
  if (interval === '1m') {
    from.setHours(from.getHours() - 6);
  } else {
    from.setDate(from.getDate() - 7);
  }
  return {
    from: from.toISOString(),
    to: to.toISOString(),
  };
}

/** Mirrors `KLTN_Web`'s `src/lib/formatters/date.ts#formatDate`. */
const dateFormatter = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium' });

export function formatDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : dateFormatter.format(date);
}

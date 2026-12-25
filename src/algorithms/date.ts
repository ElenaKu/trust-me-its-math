// Calendar dates are handled as plain numbers. No Date/UTC parsing, so time zones cannot shift a birthday.
export const isLeap = (y: number) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
export const daysInMonth = (y: number, m: number) => [31, isLeap(y) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1];
const pad = (n: number, l: number) => String(n).padStart(l, '0');
export const toIso = (y: number, m: number, d: number) => `${pad(y, 4)}-${pad(m, 2)}-${pad(d, 2)}`;
export const localToday = (now = new Date()) => toIso(now.getFullYear(), now.getMonth() + 1, now.getDate());

export type DateError = 'incomplete' | 'invalid' | 'range' | 'future';
export function parseDate(day: string, month: string, year: string, today = localToday()): { iso: string } | { error: DateError } {
  if (!day.trim() || !month || !year.trim()) return { error: 'incomplete' };
  if (!/^\d{1,2}$/.test(day.trim()) || !/^\d{1,2}$/.test(month) || !/^\d{4}$/.test(year.trim())) return { error: 'invalid' };
  const d = +day, m = +month, y = +year;
  if (m < 1 || m > 12 || d < 1 || d > daysInMonth(y, m)) return { error: 'invalid' };
  if (y < 1900) return { error: 'range' };
  const iso = toIso(y, m, d);
  return iso > today ? { error: 'future' } : { iso };
}
export const ddmmyyyy = (iso: string) => iso.slice(8, 10) + iso.slice(5, 7) + iso.slice(0, 4);
export const digitsOf = (iso: string) => [...ddmmyyyy(iso)].map(Number);

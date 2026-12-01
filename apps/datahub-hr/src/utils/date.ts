/*
 * Local wall-clock dates, in the Admin Portal's formats: dates `YYYY-MM-DD`, date-times `YYYY-MM-DDTHH:mm`.
 * `new Date('YYYY-MM-DD')` would be UTC, so local values are always parsed here.
 */

const pad = (n: number) => String(n).padStart(2, '0');

/** A local date / date-time, or an ISO timestamp with a zone, as a `Date`. */
export function parseLocal(value: string): Date {
  const match = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?$/.exec(value);
  if (!match) return new Date(value);
  const [, y, m, d, h = '0', min = '0'] = match;
  return new Date(Number(y), Number(m) - 1, Number(d), Number(h), Number(min));
}

export function toDate(ms: number): string {
  const d = new Date(ms);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function toDateTime(ms: number): string {
  const d = new Date(ms);
  return `${toDate(ms)}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export const todayIso = (now: number = Date.now()) => toDate(now);

export function addDays(date: string, days: number): string {
  const d = parseLocal(date);
  d.setDate(d.getDate() + days);
  return toDate(d.getTime());
}

/** 0 = Sunday … 6 = Saturday. */
export const weekday = (date: string) => parseLocal(date).getDay();

/** `YYYY-MM` shifted by whole months. */
export function addMonths(month: string, months: number): string {
  const d = parseLocal(`${month}-01`);
  d.setMonth(d.getMonth() + months);
  return toDate(d.getTime()).slice(0, 7);
}

export const todayISO = () => new Date().toISOString().slice(0, 10);

export const isISODate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s);

const MONTH_KEY_REGEX = /^\d{4}-\d{2}$/;

export const toMonthKey = (date: string) => (isISODate(date) ? date.slice(0, 7) : '');

export const isMonthKey = (value: string): value is `${string}-${string}` => MONTH_KEY_REGEX.test(value);

export const normalizeMonth = (value: string) => (MONTH_KEY_REGEX.test(value) ? value : '');

export const addMonths = (month: string, delta: number) => {
  if (!isMonthKey(month)) return month;
  const [year, m] = month.split('-').map(Number);
  const date = new Date(year, m - 1 + delta, 1);
  const nextYear = date.getFullYear();
  const nextMonth = (date.getMonth() + 1).toString().padStart(2, '0');
  return `${nextYear}-${nextMonth}`;
};

export const currentMonth = () => toMonthKey(todayISO());

/** inclusive range check; empty from/to means open ended */
export const inRange = (d: string, from?: string, to?: string) => {
  if (!isISODate(d)) return false;
  if (from && isISODate(from) && d < from) return false;
  if (to && isISODate(to) && d > to) return false;
  return true;
};

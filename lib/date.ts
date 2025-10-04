export const todayISO = () => new Date().toISOString().slice(0, 10);

export const isISODate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s);

/** inclusive range check; empty from/to means open ended */
export const inRange = (d: string, from?: string, to?: string) => {
  if (!isISODate(d)) return false;
  if (from && isISODate(from) && d < from) return false;
  if (to && isISODate(to) && d > to) return false;
  return true;
};
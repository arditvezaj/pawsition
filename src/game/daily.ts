const DAY_SIZES = [8, 6, 6, 7, 7, 8, 8]; // Sunday first: gentle Mondays, harder weekends.

/** Calendar date on this device, such as "2026-12-29". */
export function dateKey(date: Date): string {
  const two = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
}

export const parseDateKey = (key: string) => {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export const dailySize = (key: string) => DAY_SIZES[parseDateKey(key).getDay()];

/** Days in a row solved, up to today. Today still being open does not break the streak. */
export function streak(solved: (key: string) => boolean, today: Date): number {
  const day = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  if (!solved(dateKey(day))) day.setDate(day.getDate() - 1);
  let count = 0;
  while (solved(dateKey(day))) {
    count++;
    day.setDate(day.getDate() - 1);
  }
  return count;
}

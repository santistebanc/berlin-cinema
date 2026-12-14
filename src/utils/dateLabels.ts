/**
 * Names the date of a showing for people.
 *
 * Takes: a date such as 2026-12-15. Gives: a label such as "Tue, Dec 15", the same in every time zone.
 */
export const shortDate = (date: string): string =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });

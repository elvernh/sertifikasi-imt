// Small date helpers. All dates are "date only" (time is 00:00 UTC),
// which matches the DATE columns in the database.

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

/** Today's date (local calendar day) as a date-only value. */
export function today(): Date {
  const now = new Date();
  return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
}

/** Turns "2026-11-21" into a date-only value. */
export function parseDate(text: string): Date {
  return new Date(`${text}T00:00:00.000Z`);
}

/** Returns a new date that is `days` days after `date`. */
export function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * ONE_DAY_MS);
}

/**
 * How many days the month of `date` has (28, 29, 30 or 31).
 *
 * Trick: day 0 of a month means "the day before the 1st", which is the last
 * day of the previous month. So we ask for day 0 of NEXT month and read its day.
 * (getUTCMonth() is 0-based: January = 0, February = 1, ...)
 *
 * Example: date = 2026-02-10
 *   year = 2026, month = 1 (February), month + 1 = 2 (March)
 *   Date.UTC(2026, 2, 0) -> day before 2026-03-01 -> 2026-02-28
 *   getUTCDate() -> 28
 *
 * More examples:
 *   daysInMonth(2024-02-10) -> 29 (leap year)
 *   daysInMonth(2026-04-05) -> 30
 *   daysInMonth(2026-12-25) -> 31 (month + 1 = 12 rolls over to January 2027, day 0 = Dec 31)
 */
export function daysInMonth(date: Date): number {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate();
}

/**
 * Same day of the month, `months` months later.
 * If that month is shorter, it stops at its last day (2026-01-31 + 1 month = 2026-02-28).
 *
 * Why not just Date.UTC(year, month + months, day)? Because JavaScript overflows
 * extra days into the next month: Date.UTC(2026, 1, 31) ("Feb 31") becomes 2026-03-03.
 * So we do it in 3 steps:
 *   1. Jump to the 1st of the target month (the 1st always exists, so no overflow).
 *   2. Pick the original day, but no higher than that month's last day.
 *   3. Build the final date with that day.
 *
 * Example: addMonths(2026-01-31, 1)
 *   1. firstOfTarget = Date.UTC(2026, 0 + 1, 1)   -> 2026-02-01
 *   2. day = Math.min(31, daysInMonth(Feb 2026))   -> Math.min(31, 28) = 28
 *   3. result = Date.UTC(2026, 1, 28)              -> 2026-02-28
 *
 * More examples:
 *   addMonths(2026-11-15, 1) -> 2026-12-15 (day fits, stays 15)
 *   addMonths(2026-11-15, 3) -> 2027-02-15 (month index 13 rolls over to next year)
 *   addMonths(2026-03-31, 1) -> 2026-04-30 (April has 30 days)
 */
export function addMonths(date: Date, months: number): Date {
  const firstOfTarget = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + months, 1));
  const day = Math.min(date.getUTCDate(), daysInMonth(firstOfTarget));
  return new Date(Date.UTC(firstOfTarget.getUTCFullYear(), firstOfTarget.getUTCMonth(), day));
}

/**
 * Number of whole days from `from` to `to` (negative if `to` is earlier).
 *
 * getTime() gives milliseconds since 1970, so the difference divided by
 * ONE_DAY_MS (86,400,000 ms) is the number of days. Math.round is a safety net
 * in case the two times are a few milliseconds off, so we still get a whole number.
 *
 * Example: daysBetween(2026-11-21, 2026-11-25)
 *   difference = 4 * 86,400,000 ms = 345,600,000 ms
 *   345,600,000 / 86,400,000 = 4
 *
 * More examples:
 *   daysBetween(2026-11-25, 2026-11-21) -> -4 (`to` is earlier)
 *   daysBetween(2026-11-21, 2026-11-21) -> 0  (same day)
 *   daysBetween(2026-12-30, 2027-01-02) -> 3  (works across years)
 */
export function daysBetween(from: Date, to: Date): number {
  return Math.round((to.getTime() - from.getTime()) / ONE_DAY_MS);
}

/** Formats a date as "2026-11-21" (used in forms and tables). */
export function formatDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

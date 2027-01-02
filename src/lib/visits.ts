/** A half-finished visit is kept on the owner's own phone, in case the browser closes or the signal drops. */
export const VISIT_DRAFT = 'jf_visit';

/** The date in Dhaka, some days from today, as the database writes it. */
export function dhakaDay(daysAhead = 0): string {
  return new Date(Date.now() + 6 * 3600000 + daysAhead * 86400000).toISOString().slice(0, 10);
}

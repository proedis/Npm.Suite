/*
 * An instant as the date and time controls read and write it: the ISO string of an API in UTC,
 * `"2026-12-01T07:30:00.000Z"`, shown in the time zone of the browser. The date and the time a person
 * sees are local, `"2026-12-01"` and `"08:30"` in Rome in winter, and become an instant again only when
 * both are there. Never a `Date` in the value: it would be a mutable object in a form state.
 */


/* --------
 * Types Definition
 * -------- */

/** The local date and time of an instant, each `null` while empty */
export interface DateTimeParts {
  readonly date: string | null;
  readonly time: string | null;
}

/** A period between two instants, each `null` while empty */
export interface DateTimeRange {
  readonly from: string | null;
  readonly to: string | null;
}


/* --------
 * Constants Definition
 * -------- */

export const EMPTY_DATE_TIME: DateTimeParts = { date: null, time: null };

export const EMPTY_DATE_TIME_RANGE: DateTimeRange = { from: null, to: null };

const LOCAL_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

const LOCAL_TIME = /^(\d{2}):(\d{2})$/;


/* --------
 * Helpers
 * -------- */

function pad(value: number): string {
  return String(value).padStart(2, '0');
}


/** The local date and time of an instant, empty for `null` or a text that is not a date */
export function partsOfInstant(instant: string | null | undefined): DateTimeParts {
  const at = instant ? new Date(instant) : null;

  if (!at || Number.isNaN(at.getTime())) {
    return EMPTY_DATE_TIME;
  }

  return {
    date: `${at.getFullYear()}-${pad(at.getMonth() + 1)}-${pad(at.getDate())}`,
    time: `${pad(at.getHours())}:${pad(at.getMinutes())}`
  };
}


/**
 * The instant of a local date and time, in UTC, or `null` while either is missing. A time that the
 * clock skips (the hour the summer time starts) is moved forward by the browser, as a wall clock does
 */
export function instantOf(parts: DateTimeParts): string | null {
  const date = parts.date ? LOCAL_DATE.exec(parts.date) : null;
  const time = parts.time ? LOCAL_TIME.exec(parts.time) : null;

  if (!date || !time) {
    return null;
  }

  const at = new Date(Number(date[1]), Number(date[2]) - 1, Number(date[3]), Number(time[1]), Number(time[2]));

  return Number.isNaN(at.getTime()) ? null : at.toISOString();
}


/** Whether two instants are the same moment, whatever their writing: `…Z` and `…+01:00` included */
export function sameInstant(a: string | null | undefined, b: string | null | undefined): boolean {
  if (!a || !b) {
    return !a && !b;
  }

  return new Date(a).getTime() === new Date(b).getTime();
}

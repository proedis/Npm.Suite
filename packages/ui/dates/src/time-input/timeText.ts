/*
 * A time of day as the time controls read and write it: `"HH:mm"`, 24 hours, from `00:00` to `23:59`.
 * Never a `Date`, which would bring a day and a time zone with it, and never a duration, which carries
 * past a day. The `TimeSpan` an API sends (`"08:00:00"`) is read and written at the edge, with
 * `timeFromTimeSpan` and `timeToTimeSpan`.
 */


/* --------
 * Types Definition
 * -------- */

/** The two segments of a time, each `null` while empty */
export interface TimeParts {
  readonly hours: number | null;
  readonly minutes: number | null;
}

/** A period of a day: two `"HH:mm"`, each `null` while empty */
export interface TimeRange {
  readonly from: string | null;
  readonly to: string | null;
}


/* --------
 * Constants Definition
 * -------- */

export const EMPTY_PARTS: TimeParts = { hours: null, minutes: null };

export const EMPTY_TIME_RANGE: TimeRange = { from: null, to: null };

const MINUTES_PER_DAY = 1_440;

/** `"HH:mm"`, the value of a time control */
const TIME = /^(\d{2}):(\d{2})$/;

/** What a paste may hold: `8:30`, `08.30`, `0830`, `08:30:00` */
const PASTED_TIME = /^(\d{1,2})[:.]?(\d{2})(?::\d{2}(?:\.\d+)?)?$/;

/**
 * A `TimeSpan` of less than a day: `hh:mm`, `hh:mm:ss` or `hh:mm:ss.fffffff`, the days part refused.
 * ⚠️ Never in .NET's bracket notation: `dates.css` hands this file to Tailwind, which reads a bracketed
 * `a:b` as an arbitrary property and writes a rule postcss refuses, failing every application's build.
 */
const TIME_SPAN = /^(\d{1,2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?$/;


/* --------
 * Helpers
 * -------- */

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

function isTime(hours: number, minutes: number): boolean {
  return Number.isInteger(hours) && Number.isInteger(minutes) && hours >= 0 && hours <= 23 && minutes >= 0 && minutes <= 59;
}


/** The segments of a value, empty for `null` or a text that is not `"HH:mm"` */
export function partsOf(time: string | null | undefined): TimeParts {
  const match = time ? TIME.exec(time) : null;

  if (!match || !isTime(Number(match[1]), Number(match[2]))) {
    return EMPTY_PARTS;
  }

  return { hours: Number(match[1]), minutes: Number(match[2]) };
}


/**
 * The value of the segments: `null` while both are empty, else `"HH:mm"`, a segment left empty counting
 * as zero beside one that is not
 */
export function timeOf(parts: TimeParts): string | null {
  if (parts.hours === null && parts.minutes === null) {
    return null;
  }

  return `${pad(parts.hours ?? 0)}:${pad(parts.minutes ?? 0)}`;
}


/** Minutes from midnight, for comparing two times */
export function minutesOf(time: string): number {
  const { hours, minutes } = partsOf(time);

  return ((hours ?? 0) * 60) + (minutes ?? 0);
}


/** `"HH:mm"` of a number of minutes from midnight, kept inside the day */
export function timeAt(totalMinutes: number): string {
  const inDay = Math.min(MINUTES_PER_DAY - 1, Math.max(0, Math.round(totalMinutes)));

  return `${pad(Math.floor(inDay / 60))}:${pad(inDay % 60)}`;
}


/** A pasted time, `8:30`, `08.30`, `0830` or a TimeSpan, as `"HH:mm"`; `null` when it is not one */
export function readPastedTime(text: string): string | null {
  const match = PASTED_TIME.exec(text.trim());

  if (!match || !isTime(Number(match[1]), Number(match[2]))) {
    return null;
  }

  return `${pad(Number(match[1]))}:${match[2]}`;
}


/** The times of a day every `step` minutes, inside the limits: what the list of a time control offers */
export function timesEvery(step: number, min?: string, max?: string): string[] {
  const every = Math.max(1, Math.round(step));
  const first = min === undefined ? 0 : minutesOf(min);
  const last = max === undefined ? MINUTES_PER_DAY - 1 : minutesOf(max);
  const times: string[] = [];

  for (let at = Math.ceil(first / every) * every; at <= last; at += every) {
    times.push(timeAt(at));
  }

  return times;
}


/**
 * The `TimeSpan` an API sends for a time of day as the `"HH:mm"` of a time control, or `null`:
 * `'08:00:00'` is `'08:00'`, the seconds dropped. A TimeSpan of a day or more is not a time of day, and
 * is `null` too.
 *
 * ```ts
 * <TimeInput value={timeFromTimeSpan(dto.startTime)} onValueChange={…} />
 * ```
 *
 * With a model of `@proedis/modeler`, whose `TimeSpan` has `hours` and `minutes`, the bridge is
 * `timeFromTimeSpan(model.startTime.toString())`.
 */
export function timeFromTimeSpan(text: string | null | undefined): string | null {
  const match = text ? TIME_SPAN.exec(text.trim()) : null;

  if (!match || !isTime(Number(match[1]), Number(match[2]))) {
    return null;
  }

  return `${pad(Number(match[1]))}:${match[2]}`;
}


/** The `"HH:mm"` of a time control as the `TimeSpan` an API reads: `'08:00'` is `'08:00:00'`. `null` stays `null` */
export function timeToTimeSpan(time: string | null | undefined): string | null {
  const { hours, minutes } = partsOf(time);

  if (hours === null || minutes === null) {
    return null;
  }

  return `${pad(hours)}:${pad(minutes)}:00`;
}

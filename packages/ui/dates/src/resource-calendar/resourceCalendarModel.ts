import dayjs from 'dayjs';

import type { Tone } from '@proedis/ui/core';
import type { Dayjs } from 'dayjs';
import { intlWeekStart } from '../calendar/dateText';


/* --------
 * Types Definition
 * -------- */

/** A row of the calendar: an operator, a vehicle. The rest of the record is the caller's, and its header too */
export interface ResourceCalendarResource {
  readonly id: string;
}

/**
 * A period of a resource: an absence, a shift. `start` and `end` are a day (`"2027-01-04"`) or an instant
 * (`"2027-01-04T13:00:00.000Z"`, read in local time), and a period covers every local day it touches, even
 * in part; an end at midnight sharp does not touch the day it opens. No `end`, or `null`, is a period still
 * open, drawn to the end of the days shown.
 */
export interface ResourceCalendarPeriod {
  readonly id: string;
  readonly resourceId: string;
  readonly start: string;
  readonly end?: string | null;

  /** What the period is, drawn in its bar and added to the name of each of its days */
  readonly label: string;

  /** The soft fill of a tone of the package. Defaults to `primary` */
  readonly tone?: Tone;

  /** A colour from the data, a hex: its soft fill, winning over the tone */
  readonly color?: string | null;
}

/** How much the calendar shows at a time, and how far its arrows move: weeks, or months */
export type ResourceCalendarSpan = { readonly weeks: number } | { readonly months: number };

/** A day shown, with what every row reads of it */
export interface CalendarDay {
  readonly iso: string;
  readonly day: Dayjs;
  readonly weekend: boolean;
  readonly today: boolean;
}

/** A period placed on the days shown: its first and last column, its lane, and what is cut off */
export interface PlacedPeriod<TPeriod extends ResourceCalendarPeriod> {
  readonly period: TPeriod;

  /** The first and the last day it covers, as indexes of the days shown */
  readonly first: number;
  readonly last: number;

  /** The lane of its row, from 0: two periods that share a day never share a lane */
  readonly lane: number;

  /** It began before the first day shown */
  readonly clippedStart: boolean;

  /** It ends after the last day shown */
  readonly clippedEnd: boolean;

  /** It has no end */
  readonly open: boolean;
}

/** The periods of one row, in lanes, and which of them cover each day */
export interface PlacedRow<TPeriod extends ResourceCalendarPeriod> {
  readonly placed: readonly PlacedPeriod<TPeriod>[];
  readonly lanes: number;

  /** For each day shown, the periods covering it, by lane */
  readonly covering: readonly (readonly PlacedPeriod<TPeriod>[])[];
}


/* --------
 * Constants Definition
 * -------- */

export const ISO = 'YYYY-MM-DD';

/** What the calendar shows when nothing says otherwise: a month */
export const DEFAULT_SPAN: ResourceCalendarSpan = { months: 1 };


/* --------
 * Helpers
 * -------- */

/** The first day of the week in a language: `Intl`, then dayjs, then Sunday */
export function weekStartOf(locale: string): number {
  return intlWeekStart(locale) ?? dayjs.Ls[locale]?.weekStart ?? 0;
}

/** The first day of the span holding `day`: the start of its week, or the first of its month */
export function alignedStart(day: Dayjs, span: ResourceCalendarSpan, locale: string): Dayjs {
  if ('weeks' in span) {
    return day.subtract((day.day() - weekStartOf(locale) + 7) % 7, 'day').startOf('day');
  }

  return day.startOf('month');
}

/**
 * A span that can be shown: a whole count of weeks or months, one at least. `{ weeks: 0 }`, a negative or a
 * fractional count, would show no day at all, or never stop adding them
 */
export function shownSpan(span: ResourceCalendarSpan): ResourceCalendarSpan {
  const count = (value: number): number => Math.max(1, Math.floor(Number.isFinite(value) ? value : 1));

  return 'weeks' in span ? { weeks: count(span.weeks) } : { months: count(span.months) };
}

/**
 * The first day shown: `from` when dayjs reads it, else the start of the span holding today. A `from` that is
 * not a date (an empty string from an address) would leave every day invalid, and the days endless
 */
export function shownStart(from: string | undefined, span: ResourceCalendarSpan, locale: string): Dayjs {
  const day = from === undefined || from === '' ? null : dayjs(from);

  return day !== null && day.isValid() ? day.startOf('day') : alignedStart(dayjs(), span, locale);
}

/** The first day of the span before or after the one starting at `from` */
export function shiftedStart(from: Dayjs, span: ResourceCalendarSpan, direction: -1 | 1): Dayjs {
  return 'weeks' in span
    ? from.add(direction * span.weeks, 'week')
    : from.add(direction * span.months, 'month');
}

/** The last day of the span starting at `from`, included */
export function spanEnd(from: Dayjs, span: ResourceCalendarSpan): Dayjs {
  return shiftedStart(from, span, 1).subtract(1, 'day');
}

/**
 * The days a calendar shows first, as ISO days, both included: what to read from the server before the first
 * `onRangeChange`. With no `from`, the start of the week (in the first day of `locale`) or of the month of
 * today, as the calendar does.
 *
 * ```ts
 * // on Friday 18 December 2026
 * resourceCalendarRange({ span: { weeks: 1 }, locale: 'it' }); // { from: '2026-12-14', to: '2026-12-20' }
 * resourceCalendarRange({});                                    // { from: '2026-12-01', to: '2026-12-31' }
 * ```
 */
export function resourceCalendarRange(options: {
  readonly span?: ResourceCalendarSpan;
  readonly locale?: string;
  readonly from?: string;
}): { from: string; to: string } {
  const span = shownSpan(options.span ?? DEFAULT_SPAN);
  const start = shownStart(options.from, span, options.locale ?? dayjs.locale());

  return { from: start.format(ISO), to: spanEnd(start, span).format(ISO) };
}

/** Every day from `from` to `to`, both included, with what each row reads of it */
export function daysOf(from: Dayjs, to: Dayjs): CalendarDay[] {
  const today = dayjs().format(ISO);
  const days: CalendarDay[] = [];

  for (let day = from; !day.isAfter(to, 'day'); day = day.add(1, 'day')) {
    const iso = day.format(ISO);

    days.push({ iso, day, weekend: day.day() === 0 || day.day() === 6, today: iso === today });
  }

  return days;
}

/** The local day a start falls on: a day as it is, an instant read in local time */
function startDay(start: string): string {
  return start.length <= 10 ? start : dayjs(start).format(ISO);
}

/**
 * The last local day an end touches. An instant at midnight sharp closes the day before it, since it
 * covers nothing of its own day: an absence up to `2027-01-05T00:00` ends on the 4th
 */
function endDay(end: string, start: string): string {
  if (end.length <= 10) {
    return end;
  }

  const instant = dayjs(end);

  return instant.isSame(instant.startOf('day')) && instant.isAfter(dayjs(start))
    ? instant.subtract(1, 'day').format(ISO)
    : instant.format(ISO);
}

/**
 * The periods of a row on the days shown: the ones that touch them, cut to their edges, each in the first
 * lane free on all its days, the earlier and longer first
 */
export function placeRow<TPeriod extends ResourceCalendarPeriod>(
  periods: readonly TPeriod[],
  days: readonly CalendarDay[]
): PlacedRow<TPeriod> {
  const firstIso = days[0].iso;
  const lastIso = days[days.length - 1].iso;
  const indexOf = new Map(days.map((day, index) => [ day.iso, index ]));

  const spans = periods.flatMap((period) => {
    const from = startDay(period.start);
    const hasEnd = typeof period.end === 'string' && period.end !== '';
    const rawTo = hasEnd ? endDay(period.end as string, period.start) : null;

    /** An end before its start is a mistake of the data: the period covers its first day */
    const to = rawTo !== null && rawTo < from ? from : rawTo;

    if (from > lastIso || (to !== null && to < firstIso)) {
      return [];
    }

    return [ {
      period,
      first       : from < firstIso ? 0 : indexOf.get(from) ?? 0,
      last        : to === null || to > lastIso ? days.length - 1 : indexOf.get(to) ?? days.length - 1,
      clippedStart: from < firstIso,
      clippedEnd  : to !== null && to > lastIso,
      open        : to === null
    } ];
  });

  spans.sort((one, other) => one.first - other.first || other.last - one.last);

  /** The last day taken in each lane */
  const laneEnds: number[] = [];

  const placed = spans.map((span): PlacedPeriod<TPeriod> => {
    const free = laneEnds.findIndex((end) => end < span.first);
    const lane = free === -1 ? laneEnds.length : free;

    laneEnds[lane] = span.last;

    return { ...span, lane };
  });

  const byLane = [ ...placed ].sort((one, other) => one.lane - other.lane);

  return {
    placed,
    lanes   : Math.max(1, laneEnds.length),
    covering: days.map((_, index) => byLane.filter((each) => each.first <= index && each.last >= index))
  };
}

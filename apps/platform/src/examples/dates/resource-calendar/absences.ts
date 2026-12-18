import dayjs from 'dayjs';

import type { ResourceCalendarPeriod } from '@proedis/dates/resource-calendar';


/** An operator, as the application reads it */
export interface Operator {
  readonly id: string;
  readonly name: string;
  readonly initials: string;
  readonly division: string;
}

/** The causes of an absence, each with the colour saved on it */
export const CAUSES = {
  holiday : { name: 'Holiday', color: '#16A34A' },
  sickness: { name: 'Sickness', color: '#DC2626' },
  training: { name: 'Training', color: '#2563EB' },
  leave   : { name: 'Parental leave', color: '#9333EA' }
} as const;

export type Cause = keyof typeof CAUSES;

/** An absence, with its cause: what the calendar draws as a period */
export interface Absence extends ResourceCalendarPeriod {
  readonly cause: Cause;
}

export const OPERATORS: readonly Operator[] = [
  { id: 'o1', name: 'Giulia Ferraris', initials: 'GF', division: 'North' },
  { id: 'o2', name: 'Luca De Santis', initials: 'LD', division: 'North' },
  { id: 'o3', name: 'Sara Conti', initials: 'SC', division: 'South' },
  { id: 'o4', name: 'Ángel Núñez', initials: 'AN', division: 'South' },
  { id: 'o5', name: 'Marco Bianchi', initials: 'MB', division: 'North' },
  { id: 'o6', name: 'Elena Rossi', initials: 'ER', division: 'South' }
];

/** The first day of this month, so the example always shows today among its absences */
const MONTH = dayjs().startOf('month');

/** A day of this month, by its number; past the last one, a day of the next */
function day(date: number): string {
  return MONTH.add(date - 1, 'day').format('YYYY-MM-DD');
}

/** An instant of a day of this month, at an hour: absences of part of a day cover the whole day */
function at(date: number, hour: number): string {
  const moment = MONTH.add(date - 1, 'day');

  return moment.hour(hour).toISOString();
}

function absence(id: string, resourceId: string, cause: Cause, start: string, end: string | null): Absence {
  return { id, resourceId, cause, start, end, label: CAUSES[cause].name, color: CAUSES[cause].color };
}

export const ABSENCES: readonly Absence[] = [
  absence('a1', 'o1', 'holiday', day(3), day(9)),
  absence('a2', 'o1', 'training', at(20, 9), at(20, 13)),
  absence('a3', 'o2', 'sickness', day(12), day(14)),
  absence('a4', 'o3', 'leave', day(-19), null),
  absence('a5', 'o4', 'holiday', day(24), day(MONTH.daysInMonth() + 5)),
  absence('a6', 'o5', 'training', at(6, 14), at(7, 0)),
  absence('a7', 'o5', 'holiday', day(16), day(18))
];
